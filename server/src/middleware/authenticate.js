import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { createError } from './errorHandler.js';

/**
 * Verifies the JWT from the HTTP-only cookie or Authorization header.
 * Attaches req.user = { id, email, role } on success.
 */
export function authenticate(req, _res, next) {
  try {
    // Try cookie first (preferred), then Authorization header as fallback
    const token =
      req.cookies?.accessToken ||
      req.headers.authorization?.replace(/^Bearer\s+/i, '');

    if (!token) throw createError('Authentication required', 401);

    const payload = jwt.verify(token, env.jwtSecret);
    req.user = { id: payload.sub, email: payload.email, role: payload.role };
    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Restricts a route to specific roles.
 * Usage: router.get('/admin', authenticate, authorize('ADMIN'), handler)
 */
export function authorize(...roles) {
  return (req, _res, next) => {
    if (!req.user) return next(createError('Authentication required', 401));
    if (!roles.includes(req.user.role)) {
      return next(createError('You do not have permission to access this resource', 403));
    }
    next();
  };
}

/** Convenience shorthand for admin-only routes */
export const adminOnly = authorize('ADMIN');
