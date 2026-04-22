const db = require('./db');

async function migrate() {
  try {
    console.log("Checking uploads table schema...");
    
    // Add treatment_plan column if it doesn't exist
    await db.query(`
      ALTER TABLE uploads 
      ADD COLUMN IF NOT EXISTS treatment_plan TEXT
    `);
    console.log("Added treatment_plan column (or already exists).");

    // Add chemicals column if it doesn't exist (JSONB for better storage of chemical arrays)
    await db.query(`
      ALTER TABLE uploads 
      ADD COLUMN IF NOT EXISTS chemicals JSONB
    `);
    console.log("Added chemicals column (or already exists).");

    console.log("Migration successful!");
    process.exit(0);
  } catch (err) {
    console.error("Migration failed:", err);
    process.exit(1);
  }
}

migrate();
