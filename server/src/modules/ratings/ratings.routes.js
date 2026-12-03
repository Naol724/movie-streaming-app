import { Router } from 'express';
import { body } from 'express-validator';
import { authenticate } from '../../middleware/authenticate.js';
import * as ctrl from './ratings.controller.js';

const router = Router();

// GET /api/v1/ratings/:tmdbId — public, aggregate stats
router.get('/stats/:tmdbId', ctrl.getRatingStats);

router.use(authenticate);

// GET /api/v1/ratings/me?tmdbId= — user's own ratings
router.get('/me', ctrl.getMyRating);
router.post('/',
  [
    body('tmdbId').isInt({ min: 1 }).withMessage('tmdbId required'),
    body('mediaType').isIn(['movie', 'tv']).withMessage('mediaType must be movie or tv'),
    body('score').isFloat({ min: 0.5, max: 10 }).withMessage('Score must be 0.5–10'),
  ],
  ctrl.setRating
);
router.delete('/:tmdbId', ctrl.removeRating);

export default router;
