import { Router } from 'express';
import { body } from 'express-validator';
import { authenticate } from '../../middleware/authenticate.js';
import * as ctrl from './favorites.controller.js';

const router = Router();
router.use(authenticate);

router.get('/',            ctrl.getFavorites);
router.post('/',
  [
    body('tmdbId').isInt({ min: 1 }).withMessage('tmdbId must be a positive integer'),
    body('mediaType').isIn(['movie', 'tv']).withMessage('mediaType must be movie or tv'),
    body('title').trim().notEmpty().withMessage('title is required'),
  ],
  ctrl.addFavorite
);
router.delete('/:tmdbId',  ctrl.removeFavorite);
router.get('/check/:tmdbId', ctrl.checkFavorite);

export default router;
