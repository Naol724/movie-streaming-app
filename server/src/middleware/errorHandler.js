import { logger } from '../utils/logger.js';

/**
 * Centralised error handler — must be registered as the last middleware.
 */
export function errorHandler(err, req, res, next) {  // eslint-disable-line no-unused-vars
  logger.error(`${req.method} ${req.originalUrl} — ${err.message}`);

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => ({
      field:   e.path,
      message: e.message,
    }));
    return res.status(422).json({ success: false, message: 'Validation failed', errors });
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(409).json({
      success: false,
      message: `${field} already exists`,
    });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ success: false, message: 'Token expired' });
  }

  // Mongoose cast error (invalid ObjectId)
  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid ID format' });
  }

  // Generic
  const statusCode = err.statusCode || err.status || 500;
  const message    = err.expose ? err.message : (statusCode < 500 ? err.message : 'Internal server error');

  res.status(statusCode).json({ success: false, message });
}

/**
 * 404 handler — register before errorHandler.
 */
export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
}

/**
 * Utility to create a typed HTTP error.
 */
export function createError(message, statusCode = 500) {
  const err   = new Error(message);
  err.statusCode = statusCode;
  err.expose  = statusCode < 500;
  return err;
}
