const pool = require('./db');

async function test() {
  try {
    const res = await pool.query('SELECT NOW()');
    console.log('Connection successful:', res.rows[0]);
    
    // Check tables
    const res2 = await pool.query("SELECT table_name FROM information_schema.tables WHERE table_schema='public'");
    console.log('Tables:', res2.rows.map(r => r.table_name));

    // Try selecting from users
    try {
        const res3 = await pool.query('SELECT * FROM users LIMIT 1');
        console.log('Users selected successfully.');
    } catch(e) {
        console.error('Error selecting from users:', e.message);
    }
  } catch (err) {
    console.error('Connection error:', err.message);
  } finally {
    process.exit();
  }
}

test();
