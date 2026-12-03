import Notification from '../../models/Notification.js';
import { successResponse, paginatedResponse } from '../../utils/apiResponse.js';
import { createError } from '../../middleware/errorHandler.js';

export async function getNotifications(req, res, next) {
  try {
    const page  = parseInt(req.query.page) || 1;
    const limit = 20;
    const [items, total, unreadCount] = await Promise.all([
      Notification.find({ user: req.user.id }).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Notification.countDocuments({ user: req.user.id }),
      Notification.countDocuments({ user: req.user.id, readAt: null }),
    ]);
    paginatedResponse(res, { items, unreadCount }, { page, limit, total });
  } catch (err) { next(err); }
}

export async function markRead(req, res, next) {
  try {
    const n = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { readAt: new Date() },
      { new: true }
    );
    if (!n) throw createError('Notification not found', 404);
    successResponse(res, n);
  } catch (err) { next(err); }
}

export async function markAllRead(req, res, next) {
  try {
    await Notification.updateMany({ user: req.user.id, readAt: null }, { readAt: new Date() });
    successResponse(res, { message: 'All notifications marked as read' });
  } catch (err) { next(err); }
}

export async function deleteNotification(req, res, next) {
  try {
    const n = await Notification.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!n) throw createError('Notification not found', 404);
    successResponse(res, { message: 'Notification deleted' });
  } catch (err) { next(err); }
}
