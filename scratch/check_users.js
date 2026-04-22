const db = require('./server/db');

async function checkUsers() {
  try {
    const result = await db.query('SELECT id, name, email, package, role FROM users');
    console.log('Users in database:');
    console.table(result.rows);
  } catch (err) {
    console.error('Error checking users:', err.message);
  } finally {
    process.exit();
  }
}

checkUsers();
