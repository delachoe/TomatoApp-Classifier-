const bcrypt = require('bcryptjs');
const db = require('./db');

async function fixPasswords() {
  try {
    console.log('Hashing test user passwords...');
    const users = [
        { email: 'admin@tomato.com', password: 'admin123' },
        { email: 'gold@tomato.com', password: 'admin123' },
        { email: 'silver@tomato.com', password: 'admin123' },
        { email: 'free@tomato.com', password: 'admin123' }
    ];

    for (const u of users) {
        const hash = await bcrypt.hash(u.password, 10);
        await db.query('UPDATE users SET password_hash = $1 WHERE email = $2', [hash, u.email]);
        console.log(`Updated ${u.email} to password: ${u.password}`);
    }
    
    console.log('All test passwords synchronized.');
    process.exit(0);
  } catch (err) {
    console.error('Failed to sync passwords:', err);
    process.exit(1);
  }
}

fixPasswords();
