const bcrypt = require('bcryptjs');
const db = require('./db');

async function reset() {
  try {
    const hash = await bcrypt.hash('admin123', 10);
    await db.query('UPDATE users SET password_hash = $1 WHERE email = $2', [hash, 'admin@tomato.com']);
    console.log('Admin password updated to admin123');
    process.exit(0);
  } catch (err) {
    console.error('Failed to reset admin password:', err);
    process.exit(1);
  }
}

reset();
