import type { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import CompanyProfile, { type ICompanyProfile } from '../models/CompanyProfile.js';
import User from '../models/User.js';
import { AppError } from '../middleware/errorHandler.js';

function getUserId(req: Request): mongoose.Types.ObjectId {
  if (!req.user) throw new AppError('Not authorized', 401);
  return req.user._id as mongoose.Types.ObjectId;
}

// ─── GET /api/company-profile/me ─────────────────────────────────────────────
// Get authenticated company_admin's company profile (auto-initializes if new)
export const getMyCompanyProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const adminId = getUserId(req);

    let companyProfile = await CompanyProfile.findOne({ adminId }).lean();

    if (!companyProfile) {
      companyProfile = (
        await CompanyProfile.create({
          adminId,
          companyName: req.user?.companyName || 'My Company',
          locations: [],
          benefits: [],
          socialLinks: [],
        })
      ).toObject();
    }

    res.status(200).json({
      success: true,
      data: companyProfile,
    });
  } catch (err) {
    next(err);
  }
};

// ─── PUT /api/company-profile/me ─────────────────────────────────────────────
// Update authenticated company_admin's company profile
export const updateMyCompanyProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const adminId = getUserId(req);
    const { companyName, ...fields } = req.body as Partial<ICompanyProfile>;

    // If companyName was provided and changed, keep user document in sync
    if (companyName && typeof companyName === 'string' && companyName.trim()) {
      await User.findByIdAndUpdate(adminId, { companyName: companyName.trim() });
    }

    const updatePayload: Partial<ICompanyProfile> = {
      ...fields,
      ...(companyName ? { companyName: companyName.trim() } : {}),
    };

    const updated = await CompanyProfile.findOneAndUpdate(
      { adminId },
      { $set: updatePayload },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    res.status(200).json({
      success: true,
      message: 'Company profile updated successfully',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/company-profile/:id ────────────────────────────────────────────
// Publicly fetch any company profile by its ID or by adminId
export const getCompanyProfileById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!id || !mongoose.isValidObjectId(id)) {
      next(new AppError('Invalid company profile ID', 400));
      return;
    }

    // Try finding by company profile _id first, then by adminId
    let profile = await CompanyProfile.findById(id).lean();
    if (!profile) {
      profile = await CompanyProfile.findOne({ adminId: id }).lean();
    }

    if (!profile) {
      next(new AppError('Company profile not found', 404));
      return;
    }

    res.status(200).json({
      success: true,
      data: profile,
    });
  } catch (err) {
    next(err);
  }
};

