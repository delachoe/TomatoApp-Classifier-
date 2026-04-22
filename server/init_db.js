const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// First connection to default 'postgres' database to create the new database
const pool1 = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: 'postgres', // default DB
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT || 5432,
});

async function initDB() {
  try {
    console.log("Creating database tomatocare...");
    await pool1.query('CREATE DATABASE tomatocare');
    console.log("Database created.");
  } catch (e) {
    if (e.code === '42P04') {
      console.log("Database already exists. Proceeding...");
    } else {
      console.error("Error creating database:", e.message);
      process.exit(1);
    }
  } finally {
    await pool1.end();
  }

  // Second connection to the newly created 'tomatocare' database
  const pool2 = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: 'tomatocare',
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT || 5432,
  });

  try {
    const schemaPath = path.join(__dirname, '../database/schema.sql');
    const seedPath = path.join(__dirname, '../database/seed.sql');

    console.log("Applying schema...");
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    await pool2.query(schemaSql);
    console.log("Schema applied.");

    console.log("Applying seeds...");
    const seedSql = fs.readFileSync(seedPath, 'utf8');
    await pool2.query(seedSql);
    console.log("Seeds applied.");

    console.log("Database initialization complete!");
  } catch (e) {
    console.error("Error running scripts:", e.message);
  } finally {
    await pool2.end();
  }
}

initDB();
