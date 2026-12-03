import { Router } from 'express';
import { body, param } from 'express-validator';
import { authenticate } from '../../middleware/authenticate.js';
import * as ctrl from './watchlist.controller.js';

const router = Router();
router.use(authenticate);

router.get('/',                     ctrl.getWatchlist);
router.post('/',
  [
    body('tmdbId').isInt({ min: 1 }).withMessage('tmdbId must be a positive integer'),
    body('mediaType').isIn(['movie', 'tv']).withMessage('mediaType must be movie or tv'),
    body('title').trim().notEmpty().withMessage('title is required'),
  ],
  ctrl.addToWatchlist
);
router.patch('/:tmdbId',            ctrl.updateStatus);
router.delete('/:tmdbId',           ctrl.removeFromWatchlist);
router.get('/check/:tmdbId',        ctrl.checkItem);

export default router;
