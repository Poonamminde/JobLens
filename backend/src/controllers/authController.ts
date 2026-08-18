import type { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { validationResult } from 'express-validator';
import User, { type UserRole } from '../models/User.js';
import Company from '../models/Company.js';
import RecruiterApprovalRequest from '../models/RecruiterApprovalRequest.js';
import generateToken from '../utils/generateToken.js';
import { AppError } from '../middleware/errorHandler.js';

async function formatUserResponse(user: any) {
  const comp =
    user.companyId && typeof user.companyId === 'object' && '_id' in user.companyId
      ? user.companyId
      : null;

  let pendingRequest = null;
  if (user.role === 'recruiter' && !comp) {
    const latestRequest = await RecruiterApprovalRequest.findOne({ recruiterId: user._id })
      .sort({ requestedAt: -1 })
      .populate('companyId', 'companyName industry logoUrl')
      .lean();

    if (latestRequest) {
      pendingRequest = {
        _id: latestRequest._id,
        status: latestRequest.status,
        company: latestRequest.companyId,
        requestedAt: latestRequest.requestedAt,
      };
    }
  }

  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    companyId: comp ? comp._id : null,
    company: comp
      ? {
          _id: comp._id,
          companyName: comp.companyName,
          industry: comp.industry,
          logoUrl: comp.logoUrl,
        }
      : null,
    pendingRequest,
    createdAt: user.createdAt,
  };
}

export const register = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ success: false, errors: errors.array() });
      return;
    }

    const { name, email, password, role, companyId, companyName } = req.body as {
      name: string;
      email: string;
      password: string;
      role?: UserRole;
      companyId?: string;
      companyName?: string;
    };

    const existing = await User.findOne({ email });
    if (existing) {
      next(new AppError('An account with that email already exists', 409));
      return;
    }

    const assignedRole: UserRole =
      role === 'recruiter' || role === 'company_admin' ? role : 'user';

    const user = await User.create({
      name,
      email,
      password,
      role: assignedRole,
    });

    // If company_admin, create Company record and link companyId
    if (assignedRole === 'company_admin') {
      const company = await Company.create({
        adminId: user._id,
        companyName: companyName?.trim() || 'My Company',
        locations: [],
        benefits: [],
        socialLinks: [],
      });
      user.companyId = company._id;
      await user.save();
    }

    // If recruiter, find company and create approval request. companyId remains null until accepted!
    if (assignedRole === 'recruiter') {
      let targetCompany = null;
      if (companyId && mongoose.isValidObjectId(companyId)) {
        targetCompany = await Company.findById(companyId);
      } else if (companyName && companyName.trim()) {
        const escaped = companyName.trim().replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
        targetCompany = await Company.findOne({
          companyName: { $regex: new RegExp(`^${escaped}$`, 'i') },
        });
      }

      if (targetCompany) {
        user.companyId = null; // companyId is null until accepted
        await user.save();

        await RecruiterApprovalRequest.create({
          recruiterId: user._id,
          companyId: targetCompany._id,
          companyAdminId: targetCompany.adminId,
          status: 'pending',
          requestedAt: new Date(),
        });
      }
    }

    await user.populate('companyId', 'companyName industry logoUrl');
    generateToken(res, user._id);

    const formattedUser = await formatUserResponse(user);

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      user: formattedUser,
    });
  } catch (err) {
    next(err);
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ success: false, errors: errors.array() });
      return;
    }

    const { email, password } = req.body as { email: string; password: string };

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      next(new AppError('Invalid email or password', 401));
      return;
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      next(new AppError('Invalid email or password', 401));
      return;
    }

    await user.populate('companyId', 'companyName industry logoUrl');
    generateToken(res, user._id);

    const formattedUser = await formatUserResponse(user);

    res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      user: formattedUser,
    });
  } catch (err) {
    next(err);
  }
};

export const logout = (_req: Request, res: Response): void => {
  const isProd = process.env['NODE_ENV'] === 'production';
  res.cookie('jwt', '', {
    httpOnly: true,
    expires: new Date(0),
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
  });
  res.status(200).json({ success: true, message: 'Logged out successfully' });
};

export const getMe = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      next(new AppError('Not authorized', 401));
      return;
    }

    const user = await User.findById(req.user._id).populate(
      'companyId',
      'companyName industry logoUrl'
    );
    if (!user) {
      next(new AppError('User not found', 404));
      return;
    }

    const formattedUser = await formatUserResponse(user);

    res.status(200).json({
      success: true,
      user: formattedUser,
    });
  } catch (err) {
    next(err);
  }
};

export const updateAccount = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      next(new AppError('Not authorized', 401));
      return;
    }

    const { name, companyId, companyName } = req.body as {
      name?: string;
      companyId?: string;
      companyName?: string;
    };

    const user = await User.findById(req.user._id);
    if (!user) {
      next(new AppError('User not found', 404));
      return;
    }

    if (name !== undefined) user.name = name.trim();

    // If recruiter updates company, companyId remains null until accepted
    if (user.role === 'recruiter' && (companyId || companyName)) {
      let targetCompany = null;
      if (companyId && mongoose.isValidObjectId(companyId)) {
        targetCompany = await Company.findById(companyId);
      } else if (companyName && companyName.trim()) {
        const escaped = companyName.trim().replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
        targetCompany = await Company.findOne({
          companyName: { $regex: new RegExp(`^${escaped}$`, 'i') },
        });
      }

      if (targetCompany) {
        user.companyId = null; // companyId is null until request is accepted!

        await RecruiterApprovalRequest.findOneAndUpdate(
          { recruiterId: user._id, companyId: targetCompany._id },
          {
            $set: {
              companyAdminId: targetCompany.adminId,
              status: 'pending',
              requestedAt: new Date(),
            },
            $unset: { resolvedAt: 1 },
          },
          { upsert: true, new: true }
        );
      }
    }

    // If company_admin updates companyName
    if (user.role === 'company_admin' && companyName && companyName.trim()) {
      await Company.findOneAndUpdate(
        { adminId: user._id },
        { companyName: companyName.trim() }
      );
    }

    await user.save();
    await user.populate('companyId', 'companyName industry logoUrl');

    const formattedUser = await formatUserResponse(user);

    res.status(200).json({
      success: true,
      message: 'Account details updated successfully',
      user: formattedUser,
    });
  } catch (err) {
    next(err);
  }
};

export const changePassword = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      next(new AppError('Not authorized', 401));
      return;
    }

    const { currentPassword, newPassword } = req.body as {
      currentPassword?: string;
      newPassword?: string;
    };

    if (!currentPassword || !newPassword) {
      next(new AppError('Current password and new password are required', 400));
      return;
    }

    if (newPassword.length < 6) {
      next(new AppError('New password must be at least 6 characters', 400));
      return;
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      next(new AppError('User not found', 404));
      return;
    }

    if (user.googleId && !user.password) {
      next(
        new AppError(
          'This account signed up with Google. Password cannot be changed.',
          400
        )
      );
      return;
    }

    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      next(new AppError('Current password is incorrect', 401));
      return;
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password changed successfully',
    });
  } catch (err) {
    next(err);
  }
};
