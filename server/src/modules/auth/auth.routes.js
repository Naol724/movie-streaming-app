import { Router } from 'express';
import { body } from 'express-validator';
import { authLimiter } from '../../middleware/rateLimiter.js';
import { authenticate } from '../../middleware/authenticate.js';
import * as authController from './auth.controller.js';

const router = Router();

// All auth routes share a stricter rate limit
router.use(authLimiter);

// POST /api/v1/auth/register
router.post(
  '/register',
  [
    body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2–80 characters'),
    body('email').trim().isEmail().withMessage('A valid email is required').normalizeEmail(),
    body('password').isLength({ min: 8, max: 72 }).withMessage('Password must be 8–72 characters'),
  ],
  authController.register
);

// POST /api/v1/auth/login
router.post(
  '/login',
  [
    body('email').trim().isEmail().withMessage('A valid email is required').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  authController.login
);

// POST /api/v1/auth/refresh
router.post('/refresh', authController.refresh);

// POST /api/v1/auth/logout
router.post('/logout', authController.logout);

// GET /api/v1/auth/me — protected
router.get('/me', authenticate, authController.me);

// POST /api/v1/auth/change-password — protected
router.post(
  '/change-password',
  authenticate,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword').isLength({ min: 8, max: 72 }).withMessage('New password must be 8–72 characters'),
  ],
  authController.changePassword
);

export default router;
