import type { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import Notification from '../models/Notification.js';
import { AppError } from '../middleware/errorHandler.js';

function getUserId(req: Request): mongoose.Types.ObjectId {
  if (!req.user || !req.user._id) {
    throw new AppError('User not authenticated', 401);
  }
  return req.user._id as mongoose.Types.ObjectId;
}

// ─── GET /api/notifications ───────────────────────────────────────────────────
export const getNotifications = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = getUserId(req);
    const notifications = await Notification.find({ userId })
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();

    const unreadCount = await Notification.countDocuments({
      userId,
      read: false,
    });

    res.status(200).json({
      success: true,
      unreadCount,
      count: notifications.length,
      data: notifications,
    });
  } catch (err) {
    next(err);
  }
};

// ─── PATCH /api/notifications/:id/read ────────────────────────────────────────
export const markNotificationAsRead = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;

    if (!id || !mongoose.isValidObjectId(id)) {
      next(new AppError('Invalid notification ID', 400));
      return;
    }

    const notification = await Notification.findOneAndUpdate(
      { _id: id, userId },
      { read: true },
      { new: true }
    );

    if (!notification) {
      next(new AppError('Notification not found', 404));
      return;
    }

    res.status(200).json({
      success: true,
      data: notification,
    });
  } catch (err) {
    next(err);
  }
};

// ─── PATCH /api/notifications/read-all ────────────────────────────────────────
export const markAllNotificationsAsRead = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = getUserId(req);
    await Notification.updateMany({ userId, read: false }, { read: true });

    res.status(200).json({
      success: true,
      message: 'All notifications marked as read',
    });
  } catch (err) {
    next(err);
  }
};
