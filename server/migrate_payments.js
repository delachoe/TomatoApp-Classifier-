const db = require('./db');

async function migrate() {
    try {
        console.log("Adding package_type to payments table...");
        await db.query("ALTER TABLE payments ADD COLUMN IF NOT EXISTS package_type VARCHAR(20);");
        console.log("Migration successful.");
        process.exit(0);
    } catch (error) {
        console.error("Migration failed:", error.message);
        process.exit(1);
    }
}

migrate();
