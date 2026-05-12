const { Pool } = require('pg');
require('dotenv').config();

/**
 * PRODUCTION DATABASE CONNECTION
 * This module manages the connection to the PostgreSQL database.
 * It is designed for high-concurrency production environments (Docker/Kubernetes).
 */

const isProduction = process.env.NODE_ENV === 'production' || process.env.DB_TYPE === 'postgres';

// Connection Configuration
const dbConfig = {
  user: process.env.DB_USER || 'admin',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'tomatocare',
  password: process.env.DB_PASSWORD || 'password123',
  port: parseInt(process.env.DB_PORT || '5432'),
  // Production specific settings
  max: 20, // Maximum number of clients in the pool
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
};

const pool = new Pool(dbConfig);

// Security: Prevent sensitive data leaks in logs
pool.on('error', (err) => {
  console.error('[DATABASE ERROR]: An unexpected error occurred on an idle client.');
  if (err.code === 'ECONNREFUSED') {
    console.error('💡 HINT: PostgreSQL connection refused. If you are running locally, ensure Docker is running with `docker-compose up`.');
  }
});

/**
 * SAFE QUERY WRAPPER
 * Automatically handles parameter binding and provides standardized error logging.
 */
module.exports = {
  query: async (text, params) => {
    const start = Date.now();
    try {
      const res = await pool.query(text, params);
      const duration = Date.now() - start;
      
      // Log slow queries in production
      if (duration > 1000) {
        console.warn(`🐢 SLOW QUERY: ${duration}ms | ${text}`);
      }
      
      return res;
    } catch (error) {
      console.error(`❌ DB QUERY FAILED: ${error.message}`);
      throw error;
    }
  },
  pool
};
