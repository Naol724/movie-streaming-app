import { validationResult } from 'express-validator';
import Rating from '../../models/Rating.js';
import { successResponse, errorResponse } from '../../utils/apiResponse.js';

export async function getRatingStats(req, res, next) {
  try {
    const { tmdbId } = req.params;
    const { mediaType = 'movie' } = req.query;
    const stats = await Rating.aggregate([
      { $match: { tmdbId: parseInt(tmdbId), mediaType } },
      { $group: { _id: null, avg: { $avg: '$score' }, count: { $sum: 1 } } },
    ]);
    const result = stats[0] || { avg: 0, count: 0 };
    successResponse(res, { average: result.avg ? parseFloat(result.avg.toFixed(2)) : 0, count: result.count });
  } catch (err) { next(err); }
}

export async function getMyRating(req, res, next) {
  try {
    const { tmdbId, mediaType = 'movie' } = req.query;
    if (!tmdbId) return successResponse(res, { rating: null });
    const rating = await Rating.findOne({ user: req.user.id, tmdbId: parseInt(tmdbId), mediaType });
    successResponse(res, { rating: rating || null });
  } catch (err) { next(err); }
}

export async function setRating(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return errorResponse(res, 'Validation failed', 422, errors.array());
  try {
    const { tmdbId, mediaType, score } = req.body;
    const rating = await Rating.findOneAndUpdate(
      { user: req.user.id, tmdbId: parseInt(tmdbId), mediaType },
      { score: parseFloat(score) },
      { upsert: true, new: true }
    );
    successResponse(res, rating);
  } catch (err) { next(err); }
}

export async function removeRating(req, res, next) {
  try {
    await Rating.findOneAndDelete({ user: req.user.id, tmdbId: parseInt(req.params.tmdbId) });
    successResponse(res, { message: 'Rating removed' });
  } catch (err) { next(err); }
}
