import { Router } from 'express';
import { body, param } from 'express-validator';
import { authenticate } from '../../middleware/authenticate.js';
import * as ctrl from './reviews.controller.js';

const router = Router();

// GET /api/v1/reviews?tmdbId=&mediaType= — public
router.get('/', ctrl.getReviews);

// All write operations require auth
router.post('/',
  authenticate,
  [
    body('tmdbId').isInt({ min: 1 }).withMessage('tmdbId required'),
    body('mediaType').isIn(['movie', 'tv']).withMessage('mediaType must be movie or tv'),
    body('rating').isFloat({ min: 1, max: 10 }).withMessage('Rating must be 1–10'),
    body('content').optional().isLength({ max: 2000 }).withMessage('Review cannot exceed 2000 characters'),
  ],
  ctrl.createReview
);

router.patch('/:reviewId',
  authenticate,
  [
    body('rating').optional().isFloat({ min: 1, max: 10 }),
    body('content').optional().isLength({ max: 2000 }),
  ],
  ctrl.updateReview
);

router.delete('/:reviewId', authenticate, ctrl.deleteReview);

export default router;
