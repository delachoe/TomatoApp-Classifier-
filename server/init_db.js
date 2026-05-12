const db = require('./db');
const bcrypt = require('bcryptjs');

/**
 * DATABASE INITIALIZATION SCRIPT
 * Creates the necessary tables for the TomatoCare ecosystem.
 * Optimized for PostgreSQL.
 */

const initDb = async () => {
  console.log("🚀 Initializing Production Database Schema...");

  try {
    // 1. Users Table
    await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT DEFAULT 'user',
        package TEXT DEFAULT 'free',
        payment_status TEXT DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 2. Pricing Plans Table
    await db.query(`
      CREATE TABLE IF NOT EXISTS pricing_plans (
        id SERIAL PRIMARY KEY,
        package_name TEXT UNIQUE NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        features TEXT,
        last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 3. Uploads / Diagnostics Table
    await db.query(`
      CREATE TABLE IF NOT EXISTS uploads (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        image_path TEXT NOT NULL,
        prediction TEXT,
        confidence DECIMAL(5,4),
        treatment_plan TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 4. Payments Table
    await db.query(`
      CREATE TABLE IF NOT EXISTS payments (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        package_type TEXT NOT NULL,
        amount DECIMAL(10,2) NOT NULL,
        status TEXT DEFAULT 'pending',
        transaction_id TEXT UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Seed Initial Data
    console.log("🌱 Seeding default data...");
    
    // Seed Pricing
    await db.query(`
      INSERT INTO pricing_plans (package_name, price, features)
      VALUES 
        ('free', 0.00, 'Basic diagnosis'),
        ('silver', 4.50, 'Priority diagnosis + AI Chat'),
        ('gold', 6.00, 'Full disease history + Expert plans')
      ON CONFLICT (package_name) DO NOTHING
    `);

    // Seed Admin User (Admin / password123)
    const adminHash = await bcrypt.hash('password123', 10);
    await db.query(`
      INSERT INTO users (username, email, password, role, package)
      VALUES ('Admin', 'admin@tomatocare.com', $1, 'admin', 'gold')
      ON CONFLICT (email) DO NOTHING
    `, [adminHash]);

    console.log("✅ Database Schema Initialized Successfully!");
    process.exit(0);
  } catch (err) {
    console.error("❌ Database Initialization Failed:");
    console.error(err.message);
    process.exit(1);
  }
};

initDb();
