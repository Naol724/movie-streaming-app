import { validationResult } from 'express-validator';
import User from '../../models/User.js';
import Review from '../../models/Review.js';
import Report from '../../models/Report.js';
import Watchlist from '../../models/Watchlist.js';
import Rating from '../../models/Rating.js';
import AuditLog from '../../models/AuditLog.js';
import { successResponse, errorResponse, paginatedResponse } from '../../utils/apiResponse.js';
import { createError } from '../../middleware/errorHandler.js';

async function logAction(adminId, action, target, ip) {
  await AuditLog.create({ admin: adminId, action, target, ip }).catch(() => {});
}

export async function getAnalytics(req, res, next) {
  try {
    const [totalUsers, activeUsers, totalReviews, totalRatings, totalWatchlist, openReports] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ lastLoginAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } }),
      Review.countDocuments(),
      Rating.countDocuments(),
      Watchlist.countDocuments(),
      Report.countDocuments({ status: 'open' }),
    ]);
    successResponse(res, { totalUsers, activeUsers, totalReviews, totalRatings, totalWatchlist, openReports });
  } catch (err) { next(err); }
}

export async function getUsers(req, res, next) {
  try {
    const page  = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, parseInt(req.query.limit) || 20);
    const filter = {};
    if (req.query.search) {
      filter.$or = [
        { name:  { $regex: req.query.search, $options: 'i' } },
        { email: { $regex: req.query.search, $options: 'i' } },
      ];
    }
    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      User.countDocuments(filter),
    ]);
    paginatedResponse(res, users.map((u) => u.toPublicJSON()), { page, limit, total });
  } catch (err) { next(err); }
}

export async function updateUser(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return errorResponse(res, 'Validation failed', 422, errors.array());
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!user) throw createError('User not found', 404);
    await logAction(req.user.id, 'UPDATE_USER', req.params.id, req.ip);
    successResponse(res, { user: user.toPublicJSON() });
  } catch (err) { next(err); }
}

export async function deleteUser(req, res, next) {
  try {
    if (req.params.id === req.user.id) throw createError('You cannot delete your own account via admin', 400);
    const user = await User.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!user) throw createError('User not found', 404);
    await logAction(req.user.id, 'DEACTIVATE_USER', req.params.id, req.ip);
    successResponse(res, { message: 'User deactivated' });
  } catch (err) { next(err); }
}

export async function getPendingReviews(req, res, next) {
  try {
    const page  = parseInt(req.query.page) || 1;
    const limit = 20;
    const filter = { moderationStatus: req.query.status || 'approved' };
    const [reviews, total] = await Promise.all([
      Review.find(filter)
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Review.countDocuments(filter),
    ]);
    paginatedResponse(res, reviews, { page, limit, total });
  } catch (err) { next(err); }
}

export async function moderateReview(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return errorResponse(res, 'Validation failed', 422, errors.array());
  try {
    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { moderationStatus: req.body.status },
      { new: true }
    );
    if (!review) throw createError('Review not found', 404);
    await logAction(req.user.id, `REVIEW_${req.body.status.toUpperCase()}`, req.params.id, req.ip);
    successResponse(res, review);
  } catch (err) { next(err); }
}

export async function getReports(req, res, next) {
  try {
    const page   = parseInt(req.query.page) || 1;
    const limit  = 20;
    const filter = { status: req.query.status || 'open' };
    const [reports, total] = await Promise.all([
      Report.find(filter)
        .populate('reporter', 'name email')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Report.countDocuments(filter),
    ]);
    paginatedResponse(res, reports, { page, limit, total });
  } catch (err) { next(err); }
}

export async function updateReport(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return errorResponse(res, 'Validation failed', 422, errors.array());
  try {
    const report = await Report.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status, reviewedBy: req.user.id, reviewedAt: new Date() },
      { new: true }
    );
    if (!report) throw createError('Report not found', 404);
    await logAction(req.user.id, `REPORT_${req.body.status.toUpperCase()}`, req.params.id, req.ip);
    successResponse(res, report);
  } catch (err) { next(err); }
}
