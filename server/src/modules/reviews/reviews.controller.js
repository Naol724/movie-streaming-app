import { validationResult } from 'express-validator';
import Review from '../../models/Review.js';
import { successResponse, errorResponse, paginatedResponse } from '../../utils/apiResponse.js';
import { createError } from '../../middleware/errorHandler.js';

export async function getReviews(req, res, next) {
  try {
    const { tmdbId, mediaType, page = 1, limit = 10 } = req.query;
    const filter = { moderationStatus: 'approved' };
    if (tmdbId)    filter.tmdbId    = parseInt(tmdbId);
    if (mediaType) filter.mediaType = mediaType;

    const [reviews, total] = await Promise.all([
      Review.find(filter)
        .populate('user', 'name avatar')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit)),
      Review.countDocuments(filter),
    ]);
    paginatedResponse(res, reviews, { page: parseInt(page), limit: parseInt(limit), total });
  } catch (err) { next(err); }
}

export async function createReview(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return errorResponse(res, 'Validation failed', 422, errors.array());
  try {
    const { tmdbId, mediaType, rating, content, containsSpoilers } = req.body;
    const review = await Review.create({
      user: req.user.id, tmdbId: parseInt(tmdbId), mediaType,
      rating: parseFloat(rating), content, containsSpoilers: !!containsSpoilers,
    });
    const populated = await review.populate('user', 'name avatar');
    successResponse(res, populated, 201);
  } catch (err) {
    if (err.code === 11000) return errorResponse(res, 'You have already reviewed this title', 409);
    next(err);
  }
}

export async function updateReview(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return errorResponse(res, 'Validation failed', 422, errors.array());
  try {
    const review = await Review.findById(req.params.reviewId);
    if (!review) throw createError('Review not found', 404);
    if (review.user.toString() !== req.user.id) throw createError('You can only edit your own reviews', 403);

    const { rating, content, containsSpoilers } = req.body;
    if (rating !== undefined)         review.rating          = parseFloat(rating);
    if (content !== undefined)        review.content         = content;
    if (containsSpoilers !== undefined) review.containsSpoilers = !!containsSpoilers;
    await review.save();
    successResponse(res, review);
  } catch (err) { next(err); }
}

export async function deleteReview(req, res, next) {
  try {
    const review = await Review.findById(req.params.reviewId);
    if (!review) throw createError('Review not found', 404);
    // Allow owner or admin to delete
    if (review.user.toString() !== req.user.id && req.user.role !== 'ADMIN') {
      throw createError('You can only delete your own reviews', 403);
    }
    await review.deleteOne();
    successResponse(res, { message: 'Review deleted' });
  } catch (err) { next(err); }
}
