import { Router } from 'express';
import { body } from 'express-validator';
import { authenticate } from '../../middleware/authenticate.js';
import * as ctrl from './users.controller.js';

const router = Router();
router.use(authenticate);

// GET /api/v1/users/me
router.get('/me', ctrl.getProfile);

// PATCH /api/v1/users/me
router.patch('/me',
  [
    body('name').optional().trim().isLength({ min: 2, max: 80 }),
    body('preferences.theme').optional().isIn(['dark', 'light']),
    body('preferences.language').optional().isString(),
  ],
  ctrl.updateProfile
);

// GET /api/v1/users/me/history
router.get('/me/history', ctrl.getHistory);

// DELETE /api/v1/users/me/history
router.delete('/me/history', ctrl.clearHistory);

export default router;
