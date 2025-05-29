// src/utils/logger.js - Structured logging with trace correlation
const winston = require('winston');
const { trace } = require('@opentelemetry/api');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.printf(({ timestamp, level, message, ...meta }) => {
      // Automatically add trace context to logs
      const span = trace.getActiveSpan();
      const traceId = span?.spanContext()?.traceId || 'no-trace';
      
      return JSON.stringify({
        timestamp,
        level,
        message,
        traceId,
        service: 'sre-microservice',
        ...meta
      });
    })
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'logs/app.log' })
  ]
});

// Simple logging methods with automatic trace correlation
module.exports = {
  info: (message, meta = {}) => logger.info(message, meta),
  error: (message, error = null, meta = {}) => {
    const errorMeta = error ? { error: error.message, stack: error.stack, ...meta } : meta;
    logger.error(message, errorMeta);
  },
  warn: (message, meta = {}) => logger.warn(message, meta),
  debug: (message, meta = {}) => logger.debug(message, meta)
};