const fs = require('fs');
const path = require('path');
const db = require('./db');

async function migrate() {
  try {
    const sqlPath = path.join(__dirname, '..', 'database', 'pricing_schema.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    
    console.log('Applying pricing schema...');
    await db.query(sql);
    console.log('Successfully applied pricing schema and seeded data.');
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err.message);
    process.exit(1);
  }
}

migrate();
