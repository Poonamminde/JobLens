import type { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import User, { type UserRole } from '../models/User.js';
import generateToken from '../utils/generateToken.js';
import { AppError } from '../middleware/errorHandler.js';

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

    const { name, email, password, role, companyName } = req.body as {
      name: string;
      email: string;
      password: string;
      role?: UserRole;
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
      companyName: companyName?.trim() || '',
    });

    generateToken(res, user._id);

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        companyName: user.companyName,
        createdAt: user.createdAt,
      },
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

    generateToken(res, user._id);

    res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        companyName: user.companyName,
        createdAt: user.createdAt,
      },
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
    res.status(200).json({
      success: true,
      user: {
        _id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        companyName: req.user.companyName,
        createdAt: req.user.createdAt,
      },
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

    const { name, companyName } = req.body as {
      name?: string;
      companyName?: string;
    };

    const user = await User.findById(req.user._id);
    if (!user) {
      next(new AppError('User not found', 404));
      return;
    }

    if (name !== undefined) user.name = name.trim();
    if (companyName !== undefined) user.companyName = companyName.trim();

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Account details updated successfully',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        companyName: user.companyName,
        createdAt: user.createdAt,
      },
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

    if (!currentPassword) {
      next(new AppError('Current password is required', 400));
      return;
    }

    if (!newPassword || newPassword.length < 6) {
      next(new AppError('New password must be at least 6 characters', 400));
      return;
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      next(new AppError('User not found', 404));
      return;
    }

    if (user.googleId && !user.password) {
      next(new AppError('Google accounts cannot change password directly', 400));
      return;
    }

    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      next(new AppError('Current password is incorrect', 400));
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
