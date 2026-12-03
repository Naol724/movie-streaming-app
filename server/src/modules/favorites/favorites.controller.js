import { validationResult } from 'express-validator';
import Favorite from '../../models/Favorite.js';
import { successResponse, errorResponse, paginatedResponse } from '../../utils/apiResponse.js';
import { createError } from '../../middleware/errorHandler.js';

export async function getFavorites(req, res, next) {
  try {
    const page  = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, parseInt(req.query.limit) || 20);
    const skip  = (page - 1) * limit;
    const [items, total] = await Promise.all([
      Favorite.find({ user: req.user.id }).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Favorite.countDocuments({ user: req.user.id }),
    ]);
    paginatedResponse(res, items, { page, limit, total });
  } catch (err) { next(err); }
}

export async function addFavorite(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return errorResponse(res, 'Validation failed', 422, errors.array());
  try {
    const { tmdbId, mediaType, title, posterPath, releaseDate, voteAverage } = req.body;
    const item = await Favorite.create({
      user: req.user.id, tmdbId: parseInt(tmdbId), mediaType,
      title, posterPath, releaseDate, voteAverage,
    });
    successResponse(res, item, 201);
  } catch (err) {
    if (err.code === 11000) return successResponse(res, { message: 'Already in favorites' });
    next(err);
  }
}

export async function removeFavorite(req, res, next) {
  try {
    const result = await Favorite.findOneAndDelete({
      user: req.user.id, tmdbId: parseInt(req.params.tmdbId),
    });
    if (!result) throw createError('Item not found in favorites', 404);
    successResponse(res, { message: 'Removed from favorites' });
  } catch (err) { next(err); }
}

export async function checkFavorite(req, res, next) {
  try {
    const item = await Favorite.findOne({
      user: req.user.id, tmdbId: parseInt(req.params.tmdbId),
    });
    successResponse(res, { isFavorite: !!item, item: item || null });
  } catch (err) { next(err); }
}
