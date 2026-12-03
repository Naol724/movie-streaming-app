import { Router } from 'express';
import {
  getTrending, getPopular, getTopRated, getUpcoming,
  getMovieById, getSimilar, getRecommended,
} from './movies.controller.js';

const router = Router();

router.get('/trending',     getTrending);
router.get('/popular',      getPopular);
router.get('/top-rated',    getTopRated);
router.get('/upcoming',     getUpcoming);
router.get('/:id',          getMovieById);
router.get('/:id/similar',  getSimilar);
router.get('/:id/recommendations', getRecommended);

export default router;
