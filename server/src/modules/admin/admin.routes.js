import { Router } from 'express';
import { body } from 'express-validator';
import { authenticate, adminOnly } from '../../middleware/authenticate.js';
import * as ctrl from './admin.controller.js';

const router = Router();

// All admin routes require authentication + ADMIN role
router.use(authenticate, adminOnly);

// Analytics overview
router.get('/analytics', ctrl.getAnalytics);

// User management
router.get('/users',          ctrl.getUsers);
router.patch('/users/:id',    [body('isActive').optional().isBoolean(), body('role').optional().isIn(['USER', 'ADMIN'])], ctrl.updateUser);
router.delete('/users/:id',   ctrl.deleteUser);

// Review moderation
router.get('/reviews',        ctrl.getPendingReviews);
router.patch('/reviews/:id',  [body('status').isIn(['approved', 'rejected'])], ctrl.moderateReview);

// Reports
router.get('/reports',        ctrl.getReports);
router.patch('/reports/:id',  [body('status').isIn(['reviewed', 'dismissed'])], ctrl.updateReport);

export default router;
