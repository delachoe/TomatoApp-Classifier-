require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const db = require('./db');
const ecocashService = require('./ecocash_service');

const app = express();
const port = process.env.PORT || 3000;

// Middleware & Security
app.use(helmet()); // Secure HTTP headers
app.use(cors());
app.use(express.json());

// Rate Limiting (Prevents Brute Force/DoS)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: { status: 'error', message: 'Too many requests, please try again later.' }
});
app.use('/api/', limiter); // Apply to API routes

// Add CORS specifically for the uploads folder to ensure web app can load images
app.use('/uploads', cors(), express.static(path.join(__dirname, 'uploads')));

// Set up multer for file uploads with disk storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir);
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname) || '.jpg';
    cb(null, 'leaf-' + uniqueSuffix + ext);
  }
});
const upload = multer({ storage: storage });

const NGROK_URL = process.env.NGROK_URL || "http://127.0.0.1:5000/predict";

// ---------------------------------------------------------
// Pricing & Middleware
// ---------------------------------------------------------
const PRICES_FALLBACK = {
  free: 0,
  silver: 4.50,
  gold: 6.00
};

// HELPER: Fetch dynamic price from DB with fallback
const getPrice = async (packageType) => {
  try {
    const result = await db.query('SELECT price FROM pricing_plans WHERE package_name = $1', [packageType.toLowerCase()]);
    if (result.rows.length > 0) {
      return parseFloat(result.rows[0].price);
    }
    return PRICES_FALLBACK[packageType.toLowerCase()] || 0;
  } catch (err) {
    console.error("DB Price Fetch Error:", err.message);
    return PRICES_FALLBACK[packageType.toLowerCase()] || 0;
  }
};

// Middleware to check if user has paid for their package
const checkAccess = async (req, res, next) => {
  const userId = req.body.userId || req.query.userId || req.headers['x-user-id'];
  
  if (!userId) return next(); // Allow some requests through if no user ID provided (fallback)

  try {
    const result = await db.query('SELECT package, payment_status FROM users WHERE id = $1', [userId]);
    if (result.rows.length === 0) return res.status(404).json({ status: "error", message: "User not found" });

    const user = result.rows[0];
    if (user.package !== 'free' && user.payment_status !== 'completed') {
      return res.status(403).json({ 
        status: "error", 
        message: "Payment required", 
        requiresPayment: true 
      });
    }
    next();
  } catch (error) {
    res.status(500).json({ status: "error", message: "Access check failed" });
  }
};

// Middleware to check if user is an admin
const isAdmin = async (req, res, next) => {
  const userId = req.headers['x-user-id']; // Simplified for this implementation
  if (!userId) return res.status(401).json({ status: 'error', message: 'Unauthorized' });
  
  try {
    const result = await db.query('SELECT role FROM users WHERE id = $1', [userId]);
    if (result.rows.length > 0 && result.rows[0].role === 'admin') {
      next();
    } else {
      res.status(403).json({ status: 'error', message: 'Forbidden: Admin access required' });
    }
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Admin check failed' });
  }
};

// ðŸŸ¢ UTILITY: Validate Password Complexity
const validatePassword = (password) => {
  const minLength = 6;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSymbol = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  if (password.length < minLength) return "Password must be at least 6 characters long";
  if (!hasUpper) return "Password must contain at least one uppercase letter";
  if (!hasLower) return "Password must contain at least one lowercase letter";
  if (!hasNumber) return "Password must contain at least one number";
  if (!hasSymbol) return "Password must contain at least one symbol";
  
  return null; // Valid
};

// Authentication (Real PostgreSQL Integration)
// ---------------------------------------------------------

// Register
app.post('/api/register', async (req, res) => {
  const { name, email, password, package = 'free' } = req.body;
  
  const passwordError = validatePassword(password);
  if (passwordError) return res.status(400).json({ status: "error", message: passwordError });

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await db.query(
      'INSERT INTO users (name, email, password_hash, package, payment_status) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, role, package, payment_status',
      [name, email, hashedPassword, package, package === 'free' ? 'completed' : 'pending']
    );
    
    // Create empty profile
    await db.query('INSERT INTO profiles (user_id, full_name) VALUES ($1, $2)', [result.rows[0].id, name]);
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Registration error:", error.message);
    res.status(500).json({ status: "error", message: "User registration failed" });
  }
});

// Login
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      return res.status(401).json({ status: "error", message: "Invalid credentials" });
    }

    const user = result.rows[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ status: "error", message: "Invalid credentials" });
    }

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      package: user.package,
      paymentStatus: user.payment_status,
      expiry: user.expiry_date
    });
  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({ status: "error", message: "Login failed" });
  }
});

// GET /api/user/:id - Fetch latest user data
app.get('/api/user/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await db.query(
      'SELECT id, name, email, role, package, payment_status, expiry_date FROM users WHERE id = $1',
      [id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'User not found' });
    
    const user = result.rows[0];
    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      package: user.package,
      paymentStatus: user.payment_status,
      expiry: user.expiry_date
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Failed to fetch user' });
  }
});

app.post('/api/predict', upload.single('image'), checkAccess, async (req, res) => {
  const userId = req.body.userId || 1; // Fallback for mixed compatibility
  if (!req.file) {
    return res.status(400).json({ status: "error", message: "No image provided" });
  }

  try {
    console.log("Forwarding image to local AI service...");
    const imagePath = req.file.path;
    const filename = req.file.filename;
    const protocol = req.protocol;
    const host = req.get('host');
    const imageUrl = `/uploads/${filename}`;
    
    // Build form data for the ngrok service
    const form = new FormData();
    form.append('image', fs.createReadStream(imagePath));

    const response = await axios.post(NGROK_URL, form, {
      headers: {
        ...form.getHeaders(),
        'ngrok-skip-browser-warning': 'true'
      }
    });

    console.log("Response from ngrok:", response.data);
    
    const prediction = response.data.prediction;
    const dbResult = await db.query(
      'INSERT INTO uploads (user_id, image_path, classification_result, confidence_score) VALUES ($1, $2, $3, $4) RETURNING id',
      [userId, filename, prediction?.class_name || "Unknown", prediction?.confidence || 0.0]
    );

    // Return prediction with the real database ID and image URL
    const uploadId = dbResult.rows[0].id;
    let finalResponse = {
      ...response.data,
      id: uploadId,
      imageUrl: imageUrl
    };

    // ðŸŸ¢ TASK: If user is GOLD and infected, generate personal treatment plan via VA
    const userPkgResult = await db.query('SELECT package FROM users WHERE id = $1', [userId]);
    const userPackage = userPkgResult.rows[0]?.package || 'free';
    const classification = prediction?.class_name || "Unknown";

    if (userPackage === 'gold' && classification !== 'Healthy') {
      try {
        console.log(`Generating AI treatment plan for Gold user ${userId} (Disease: ${classification})...`);
        const prompt = `Act as an expert plant pathologist specialized in Tengeru 97 tomatoes in Zimbabwe. 
        For the disease "${classification}", provide a concise but expert treatment plan and list 3 specific chemicals or fungicides recommended. 
        Format your response Exactly like this: 
        PLAN: [Detailed plan] 
        CHEMICALS: [Chem 1], [Chem 2], [Chem 3]`;

        const chatbotResponse = await axios.post('http://127.0.0.1:5001/api/chat', { 
          user_id: userId,
          message: prompt 
        });

        if (chatbotResponse.data.status === 'success') {
          const aiText = chatbotResponse.data.reply;
          // Basic parser for the AI format
          const planMatch = aiText.match(/PLAN:\s*([\s\S]+?)(?=CHEMICALS:|$)/i);
          const chemMatch = aiText.match(/CHEMICALS:\s*([\s\S]+)$/i);
          
          const treatmentPlan = planMatch ? planMatch[1].trim() : aiText;
          const chemicals = chemMatch ? chemMatch[1].split(',').map(c => c.trim()) : [];

          await db.query(
            'UPDATE uploads SET treatment_plan = $1, chemicals = $2 WHERE id = $3',
            [treatmentPlan, JSON.stringify(chemicals), uploadId]
          );

          // Update response for immediate display
          finalResponse.treatment = treatmentPlan;
          finalResponse.chemicals = chemicals;
          console.log("AI treatment plan stored and sent to client.");
        }
      } catch (aiErr) {
        console.error("AI Treatment Generation Failed, falling back to static:", aiErr.message);
        // Fallback: Fetch static treatment if available
        const staticResult = await db.query(
          'SELECT description, chemicals FROM treatments WHERE disease_name = $1',
          [classification]
        );
        if (staticResult.rows.length > 0) {
          finalResponse.treatment = staticResult.rows[0].description;
          finalResponse.chemicals = staticResult.rows[0].chemicals;
        }
      }
    }

    res.json(finalResponse);
  } catch (error) {
    console.error("Prediction error:", error.message);
    if (error.response) {
      console.error("Diagnostic Service Response Error:", error.response.status, error.response.data);
      // If it's a 400 (validation error), pass it through nicely
      if (error.response.status === 400) {
        return res.status(400).json(error.response.data);
      }
    }
    res.status(500).json({ 
      status: "error", 
      message: "Classification service unavailable",
      details: error.response?.data?.message || error.message 
    });
  }
});

// ---------------------------------------------------------
// Results & Admin Stats (Mocked for consistency)
// ---------------------------------------------------------
app.get('/api/results/:id', async (req, res) => {
  const { id } = req.params;
  const packageType = req.query.package || 'free';
  
  try {
    const result = await db.query(
      `SELECT u.*, t.description as static_treatment, t.chemicals as static_chemicals 
       FROM uploads u 
       LEFT JOIN treatments t ON u.classification_result = t.disease_name 
       WHERE u.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ status: "error", message: "Result not found" });
    }

    const row = result.rows[0];
    const protocol = req.protocol;
    const host = req.get('host');
    
    // Return relative path to be handled by client/proxy
    const imageUrl = row.image_path.startsWith('http') 
      ? row.image_path 
      : `/uploads/${row.image_path}`;

    const response = {
      id: row.id,
      imageUrl: imageUrl,
      status: row.classification_result,
      confidence: (row.confidence_score * 100).toFixed(1) + "%",
      timestamp: row.created_at
    };

    if (packageType === 'gold') {
      // Prioritize AI-generated plan, fallback to static if missing
      response.treatment = row.treatment_plan || (row.static_treatment || "No treatment plan available for this classification yet.");
      response.chemicals = row.chemicals || (row.static_chemicals || []);
    }

    res.json(response);
  } catch (error) {
    console.error("Fetch results error:", error.message);
    res.status(500).json({ status: "error", message: "Failed to fetch results" });
  }
});

// ðŸŸ¢ PUBLIC: GET /api/pricing - Get current prices and features
app.get('/api/pricing', async (req, res) => {
  try {
    const result = await db.query('SELECT package_name, price, features FROM pricing_plans ORDER BY price ASC');
    res.json(result.rows);
  } catch (error) {
    console.error("Pricing fetch error:", error.message);
    res.status(500).json({ status: "error", message: "Failed to fetch pricing" });
  }
});

app.get('/api/stats', async (req, res) => {
  try {
    const userCount = await db.query('SELECT COUNT(*) FROM users');
    const uploadCount = await db.query('SELECT COUNT(*) FROM uploads');
    const recentUsers = await db.query('SELECT id, name, package, role, created_at FROM users ORDER BY created_at DESC LIMIT 10');
    
    // Revenue Estimation (Total completed payments)
    const revenueResult = await db.query("SELECT SUM(amount) FROM payments WHERE status = 'completed'");
    const totalRevenue = parseFloat(revenueResult.rows[0].sum || 0);

    // Activity trend (last 7 days of uploads)
    const trendResult = await db.query(`
      SELECT TO_CHAR(created_at, 'Mon DD') as date, COUNT(*) as count 
      FROM uploads 
      WHERE created_at > CURRENT_DATE - INTERVAL '7 days'
      GROUP BY date 
      ORDER BY MIN(created_at)
    `);

    res.json({
      totalUsers: parseInt(userCount.rows[0].count),
      activeSubscriptions: parseInt(userCount.rows[0].count), // Simplified
      totalUploads: parseInt(uploadCount.rows[0].count),
      revenue: totalRevenue,
      recentUsers: recentUsers.rows.map(u => ({
        ...u,
        status: 'Active'
      })),
      analytics: trendResult.rows.map(r => ({
        name: r.date,
        uploads: parseInt(r.count)
      }))
    });
  } catch (error) {
    console.error("Stats error:", error.message);
    res.status(500).json({ status: "error", message: "Failed to fetch stats" });
  }
});

// ---------------------------------------------------------
// Admin Management Routes
// ---------------------------------------------------------

// GET /api/admin/users - List all users
app.get('/api/admin/users', isAdmin, async (req, res) => {
  try {
    const result = await db.query(`
      SELECT id, name, email, role, package, payment_status, created_at 
      FROM users 
      ORDER BY created_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Failed to fetch users' });
  }
});

// DELETE /api/admin/users/:id - Delete a user
app.delete('/api/admin/users/:id', isAdmin, async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM profiles WHERE user_id = $1', [id]);
    await db.query('DELETE FROM uploads WHERE user_id = $1', [id]);
    await db.query('DELETE FROM payments WHERE user_id = $1', [id]);
    await db.query('DELETE FROM users WHERE id = $1', [id]);
    res.json({ status: 'success', message: 'User and all related data deleted' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Failed to delete user' });
  }
});

// DELETE /api/admin/uploads/:id - Delete an upload record and its image file
app.delete('/api/admin/uploads/:id', isAdmin, async (req, res) => {
  const { id } = req.params;
  try {
    // 1. Get the image path first so we can delete the file
    const result = await db.query('SELECT image_path FROM uploads WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Upload not found' });
    }
    
    const imagePath = result.rows[0].image_path;
    const fullPath = path.join(__dirname, 'uploads', imagePath);

    // 2. Delete from database
    await db.query('DELETE FROM uploads WHERE id = $1', [id]);

    // 3. Delete from filesystem (non-blocking)
    if (fs.existsSync(fullPath)) {
      fs.unlink(fullPath, (err) => {
        if (err) console.error(`Failed to delete image file: ${fullPath}`, err.message);
      });
    }

    res.json({ status: 'success', message: 'Upload deleted successfully' });
  } catch (error) {
    console.error("Delete upload error:", error.message);
    res.status(500).json({ status: 'error', message: 'Failed to delete upload' });
  }
});

// GET /api/admin/uploads - View all uploaded images across platform
app.get('/api/admin/uploads', isAdmin, async (req, res) => {
  try {
    const result = await db.query(`
      SELECT u.*, us.name as user_name 
      FROM uploads u 
      JOIN users us ON u.user_id = us.id 
      ORDER BY u.created_at DESC
    `);
    
    const host = req.get('host');
    const protocol = req.protocol;
    
    const uploads = result.rows.map(row => ({
      ...row,
      imageUrl: row.image_path.startsWith('http') ? row.image_path : `/uploads/${row.image_path}`
    }));
    
    res.json(uploads);
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Failed to fetch global uploads' });
  }
});

// PUT /api/admin/pricing - Update plan details
app.put('/api/admin/pricing', isAdmin, async (req, res) => {
  const { package_name, price, features } = req.body;
  try {
    await db.query(
      'UPDATE pricing_plans SET price = $1, features = $2, updated_at = CURRENT_TIMESTAMP WHERE package_name = $3',
      [price, JSON.stringify(features), package_name]
    );
    res.json({ status: 'success', message: `Pricing for ${package_name} updated successfully` });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Failed to update pricing' });
  }
});

// ðŸŸ¢ ADMIN: POST /api/admin/users - Create a new user account
app.post('/api/admin/users', isAdmin, async (req, res) => {
  const { name, email, password, package = 'free', role = 'user' } = req.body;
  
  const passwordError = validatePassword(password);
  if (passwordError) return res.status(400).json({ status: "error", message: passwordError });

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await db.query(
      'INSERT INTO users (name, email, password_hash, package, role, payment_status) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, name, email, role, package',
      [name, email, hashedPassword, package, role, package === 'free' ? 'completed' : 'pending']
    );
    
    // Create empty profile
    await db.query('INSERT INTO profiles (user_id, full_name) VALUES ($1, $2)', [result.rows[0].id, name]);
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Admin user creation error:", error.message);
    res.status(500).json({ status: "error", message: "Failed to create user" });
  }
});

// Removed admin reset password endpoint for security

// ---------------------------------------------------------
// User Dashboard Endpoints (Real-Time)
// ---------------------------------------------------------

// GET /api/user/:id/stats  â€“ per-user overview stats + weekly chart
app.get('/api/user/:id/stats', async (req, res) => {
  const { id } = req.params;
  try {
    // Total scans for this user
    const totalResult = await db.query(
      'SELECT COUNT(*) FROM uploads WHERE user_id = $1',
      [id]
    );
    const totalScans = parseInt(totalResult.rows[0].count);

    // Health rate = % of uploads classified as "Healthy"
    const healthyResult = await db.query(
      "SELECT COUNT(*) FROM uploads WHERE user_id = $1 AND LOWER(classification_result) = 'healthy'",
      [id]
    );
    const healthyCount = parseInt(healthyResult.rows[0].count);
    const healthRate = totalScans > 0 ? Math.round((healthyCount / totalScans) * 100) : 0;

    // Weekly data â€“ count per day for the last 7 days
    const weeklyResult = await db.query(
      `SELECT TO_CHAR(created_at, 'Dy') AS day, COUNT(*) AS count
       FROM uploads
       WHERE user_id = $1
         AND created_at >= NOW() - INTERVAL '7 days'
       GROUP BY DATE(created_at), TO_CHAR(created_at, 'Dy')
       ORDER BY DATE(created_at)`,
      [id]
    );
    const weeklyData = weeklyResult.rows.map(r => ({
      name: r.day,
      count: parseInt(r.count),
    }));

    // User package info
    const userResult = await db.query(
      'SELECT package, expiry_date FROM users WHERE id = $1',
      [id]
    );
    const userRow = userResult.rows[0] || {};

    res.json({
      totalScans,
      healthRate,
      weeklyData,
      package: userRow.package || 'free',
      expiry: userRow.expiry_date || null,
    });
  } catch (error) {
    console.error('User stats error:', error.message);
    res.status(500).json({ status: 'error', message: 'Failed to fetch user stats' });
  }
});

// GET /api/user/:id/history  â€“ full upload history for the user
app.get('/api/user/:id/history', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await db.query(
      `SELECT id, image_path, classification_result, confidence_score, created_at
       FROM uploads
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT 50`,
      [id]
    );

    const protocol = req.protocol;
    const host = req.get('host');

    const history = result.rows.map(row => ({
      id: row.id,
      result: row.classification_result,
      confidence: (parseFloat(row.confidence_score) * 100).toFixed(1) + '%',
      date: row.created_at,
      imageUrl: row.image_path.startsWith('http')
        ? row.image_path
        : `/uploads/${row.image_path}`,
    }));

    res.json(history);
  } catch (error) {
    console.error('User history error:', error.message);
    res.status(500).json({ status: 'error', message: 'Failed to fetch history' });
  }
});

// GET /api/user/:id  â€“ fetch full user profile
app.get('/api/user/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await db.query(
      'SELECT id, name, email, package, payment_status, expiry_date, role FROM users WHERE id = $1',
      [id]
    );
    if (result.rows.length === 0) return res.status(404).json({ status: 'error', message: 'User not found' });
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Fetch user error:', error.message);
    res.status(500).json({ status: 'error', message: 'Failed to fetch user' });
  }
});

// PUT /api/user/:id/profile  â€“ update user name (and optionally password)
app.put('/api/user/:id/profile', async (req, res) => {
  const { id } = req.params;
  const { name, password } = req.body;
  try {
    if (password && password.trim() !== '') {
      const passwordError = validatePassword(password);
      if (passwordError) return res.status(400).json({ status: "error", message: passwordError });

      const hashedPassword = await bcrypt.hash(password, 10);
      await db.query(
        'UPDATE users SET name = $1, password_hash = $2 WHERE id = $3',
        [name, hashedPassword, id]
      );
    } else {
      await db.query('UPDATE users SET name = $1 WHERE id = $2', [name, id]);
    }
    // Also update profiles table
    await db.query(
      'UPDATE profiles SET full_name = $1 WHERE user_id = $2',
      [name, id]
    );
    res.json({ status: 'success', message: 'Profile updated' });
  } catch (error) {
    console.error('Profile update error:', error.message);
    res.status(500).json({ status: 'error', message: 'Failed to update profile' });
  }
});

// ðŸŸ¢ CHATBOT PROXY: Forward messages to the Flask chatbot service
app.post('/api/chat', async (req, res) => {
  try {
    const { user_id, message } = req.body;
    const chatbotUrl = process.env.CHATBOT_URL || 'http://127.0.0.1:5001/api/chat';
    
    const response = await axios.post(chatbotUrl, {
      user_id,
      message
    });
    
    res.json(response.data);
  } catch (error) {
    console.error('Chatbot proxy error:', error.message);
    res.status(500).json({ 
      status: 'error', 
      message: 'The Assistant is currently resting. Please try again later.' 
    });
  }
});

// ---------------------------------------------------------
// Monitoring & Lifecycle
// ---------------------------------------------------------

// Health Check (Used by Docker/Kubernetes)
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'up', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

const server = app.listen(port, '0.0.0.0', () => {
  console.log(`🚀 Shared Backend running on all interfaces at http://0.0.0.0:${port}`);
});

// Graceful Shutdown (Protects DB connections)
const gracefulShutdown = () => {
  console.log('🛑 Received kill signal, shutting down gracefully...');
  server.close(async () => {
    console.log('HTTP server closed.');
    try {
      await db.pool.end();
      console.log('Database pool closed.');
      process.exit(0);
    } catch (err) {
      console.error('Error closing database pool:', err.message);
      process.exit(1);
    }
  });
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

// ---------------------------------------------------------
// EcoCash Payment Gateway Endpoints
// ---------------------------------------------------------

// Initiate EcoCash Payment
app.post('/api/payments/initiate', async (req, res) => {
  const { userId, msisdn, packageType } = req.body;
  
  try {
    let effectivePackage = packageType;
    if (!effectivePackage || effectivePackage === 'free') {
      effectivePackage = 'silver'; // Default to silver if trying to pay but package is unknown/free
    }
    const amount = await getPrice(effectivePackage);
    
    if (amount <= 0) {
      return res.status(400).json({ status: "error", message: "Invalid package for payment" });
    }

    try {
      const transactionId = await ecocashService.initiatePayment(userId, msisdn, amount, effectivePackage);
      res.json({ status: "success", transactionId, message: "USSD Push sent to your phone" });
    } catch (error) {
      console.error("Payment initiation error:", error.message);
      res.status(500).json({ status: "error", message: "Failed to initiate payment" });
    }
  } catch (error) {
    console.error("Payment setup error:", error.message);
    res.status(500).json({ status: "error", message: "Internal server error during payment setup" });
  }
});

// Check Payment Status (Polling)
app.get('/api/payments/status/:userId', async (req, res) => {
  const { userId } = req.params;
  try {
    const status = await ecocashService.checkUserPaymentStatus(userId);
    res.json(status);
  } catch (error) {
    res.status(500).json({ status: "error", message: "Failed to check status" });
  }
});
module.exports = app;
