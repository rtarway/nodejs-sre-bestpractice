// src/server.js - Main server with health checks and middleware
require('./instrumentation'); 
require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const promClient = require('prom-client');
const logger = require('./utils/logger');
const db = require('./database/db');
const kafka = require('./kafka/kafka');
const OrderController = require('./controllers/orderController');

const app = express();
const orderController = new OrderController();

// Middleware
app.use(helmet()); // Security headers
app.use(express.json()); // Parse JSON bodies

// Custom metrics (in addition to auto-instrumentation)
const httpRequestDuration = new promClient.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code']
});

// Request logging and metrics middleware
app.use((req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = (Date.now() - start) / 1000;
    
    // Record custom metric
    httpRequestDuration
      .labels(req.method, req.route?.path || req.path, res.statusCode)
      .observe(duration);
    
    // Log request
    logger.info('HTTP Request', {
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      duration: `${duration * 1000}ms`
    });
  });
  
  next();
});

// Routes
app.post('/orders', orderController.createOrder.bind(orderController));
app.get('/orders/:orderId', orderController.getOrder.bind(orderController));

// Health check endpoint - Essential for SRE monitoring
app.get('/health', async (req, res) => {
  try {
    const checks = await Promise.all([
      db.healthCheck(),
      kafka.healthCheck()
    ]);
    
    const overallStatus = checks.every(check => check.status === 'healthy') 
      ? 'healthy' : 'unhealthy';
    
    const healthResponse = {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      checks
    };
    
    const statusCode = overallStatus === 'healthy' ? 200 : 503;
    res.status(statusCode).json(healthResponse);
    
  } catch (error) {
    logger.error('Health check failed', error);
    res.status(503).json({
      status: 'unhealthy',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Metrics endpoint for Prometheus
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', promClient.register.contentType);
  res.end(await promClient.register.metrics());
});

// Error handling middleware
app.use((error, req, res, next) => {
  logger.error('Unhandled error', error);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

// Start server
async function startServer() {
  try {
    // Initialize connections
    await kafka.connect();
    
    const port = process.env.PORT || 3001;
    app.listen(port, () => {
      logger.info('Server started successfully', { 
        port,
        environment: process.env.NODE_ENV || 'development'
      });
    });
    
  } catch (error) {
    logger.error('Failed to start server', error);
    process.exit(1);
  }
}

startServer();