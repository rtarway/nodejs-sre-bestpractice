// src/database/db.js - Simple database connection with auto-instrumentation
const { Pool } = require('pg');
const logger = require('../utils/logger');

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'sre_demo',
  user: process.env.DB_USER || 'sre_user',
  password: process.env.DB_PASSWORD || 'sre_password',
  max: 10 // Connection pool size
});

// Simple query function - automatically instrumented by OpenTelemetry
async function query(text, params = []) {
  try {
    const result = await pool.query(text, params);
    logger.info('Database query executed', { 
      rowCount: result.rowCount,
      command: text.split(' ')[0] 
    });
    return result;
  } catch (error) {
    logger.error('Database query failed', error, { query: text });
    throw error;
  }
}

// Health check for database
async function healthCheck() {
  try {
    await query('SELECT 1');
    return { status: 'healthy', component: 'database' };
  } catch (error) {
    return { status: 'unhealthy', component: 'database', error: error.message };
  }
}

module.exports = { query, healthCheck };