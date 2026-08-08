import type { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import UserProfile, { type IUserProfile } from '../models/UserProfile.js';
import User from '../models/User.js';
import { AppError } from '../middleware/errorHandler.js';

function getUserId(req: Request): mongoose.Types.ObjectId {
  if (!req.user) throw new AppError('Not authorized', 401);
  return req.user._id as mongoose.Types.ObjectId;
}

// ─── GET /api/user-profile (or /api/profile) ─────────────────────────────────
export const getUserProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = getUserId(req);

    let userProfile = await UserProfile.findOne({ userId }).lean();

    if (!userProfile) {
      // Auto-initialize profile for candidate
      userProfile = (await UserProfile.create({
        userId,
        headline: '',
        skills: [],
        socialLinks: [],
      })).toObject();
    }

    res.status(200).json({
      success: true,
      data: userProfile,
    });
  } catch (err) {
    next(err);
  }
};

// ─── PUT /api/user-profile (or /api/profile) ─────────────────────────────────
export const updateUserProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = getUserId(req);
    const { name, ...userProfileFields } = req.body as Partial<IUserProfile> & { name?: string };

    // If user wants to update their display name, update User document
    if (name && typeof name === 'string' && name.trim()) {
      await User.findByIdAndUpdate(userId, { name: name.trim() });
    }

    const updatedUserProfile = await UserProfile.findOneAndUpdate(
      { userId },
      { $set: userProfileFields },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedUserProfile,
    });
  } catch (err) {
    next(err);
  }
};

