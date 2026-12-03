import { validationResult } from 'express-validator';
import User from '../../models/User.js';
import ViewingHistory from '../../models/ViewingHistory.js';
import { successResponse, errorResponse, paginatedResponse } from '../../utils/apiResponse.js';
import { createError } from '../../middleware/errorHandler.js';

export async function getProfile(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) throw createError('User not found', 404);
    successResponse(res, { user: user.toPublicJSON() });
  } catch (err) { next(err); }
}

export async function updateProfile(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return errorResponse(res, 'Validation failed', 422, errors.array());
  try {
    const user = await User.findById(req.user.id);
    if (!user) throw createError('User not found', 404);

    const { name, avatar, preferences } = req.body;
    if (name)        user.name    = name;
    if (avatar)      user.avatar  = avatar;
    if (preferences) user.preferences = { ...user.preferences.toObject(), ...preferences };

    await user.save();
    successResponse(res, { user: user.toPublicJSON() });
  } catch (err) { next(err); }
}

export async function getHistory(req, res, next) {
  try {
    const page  = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, parseInt(req.query.limit) || 20);
    const [items, total] = await Promise.all([
      ViewingHistory.find({ user: req.user.id })
        .sort({ viewedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      ViewingHistory.countDocuments({ user: req.user.id }),
    ]);
    paginatedResponse(res, items, { page, limit, total });
  } catch (err) { next(err); }
}

export async function clearHistory(req, res, next) {
  try {
    await ViewingHistory.deleteMany({ user: req.user.id });
    successResponse(res, { message: 'History cleared' });
  } catch (err) { next(err); }
}
