import { validationResult } from 'express-validator';
import Watchlist from '../../models/Watchlist.js';
import { successResponse, errorResponse, paginatedResponse } from '../../utils/apiResponse.js';
import { createError } from '../../middleware/errorHandler.js';

export async function getWatchlist(req, res, next) {
  try {
    const page  = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, parseInt(req.query.limit) || 20);
    const skip  = (page - 1) * limit;

    const [items, total] = await Promise.all([
      Watchlist.find({ user: req.user.id }).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Watchlist.countDocuments({ user: req.user.id }),
    ]);
    paginatedResponse(res, items, { page, limit, total });
  } catch (err) { next(err); }
}

export async function addToWatchlist(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return errorResponse(res, 'Validation failed', 422, errors.array());

  try {
    const { tmdbId, mediaType, title, posterPath, releaseDate, voteAverage } = req.body;
    const item = await Watchlist.findOneAndUpdate(
      { user: req.user.id, tmdbId: parseInt(tmdbId), mediaType },
      { $setOnInsert: { user: req.user.id, tmdbId: parseInt(tmdbId), mediaType, title, posterPath, releaseDate, voteAverage } },
      { upsert: true, new: true, rawResult: false }
    );
    successResponse(res, item, 201);
  } catch (err) {
    if (err.code === 11000) return successResponse(res, { message: 'Already in watchlist' });
    next(err);
  }
}

export async function updateStatus(req, res, next) {
  try {
    const { status } = req.body;
    if (!['want_to_watch', 'watching', 'watched'].includes(status)) {
      return errorResponse(res, 'Invalid status', 400);
    }
    const item = await Watchlist.findOneAndUpdate(
      { user: req.user.id, tmdbId: parseInt(req.params.tmdbId) },
      { status },
      { new: true }
    );
    if (!item) throw createError('Item not found in watchlist', 404);
    successResponse(res, item);
  } catch (err) { next(err); }
}

export async function removeFromWatchlist(req, res, next) {
  try {
    const result = await Watchlist.findOneAndDelete({
      user: req.user.id, tmdbId: parseInt(req.params.tmdbId),
    });
    if (!result) throw createError('Item not found in watchlist', 404);
    successResponse(res, { message: 'Removed from watchlist' });
  } catch (err) { next(err); }
}

export async function checkItem(req, res, next) {
  try {
    const item = await Watchlist.findOne({
      user: req.user.id, tmdbId: parseInt(req.params.tmdbId),
    });
    successResponse(res, { inWatchlist: !!item, item: item || null });
  } catch (err) { next(err); }
}
