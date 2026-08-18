import { Router } from 'express';
import { body } from 'express-validator';
import rateLimit from 'express-rate-limit';
import {
  register,
  login,
  logout,
  getMe,
  updateAccount,
  changePassword,
} from '../controllers/authController.js';
import {
  completeGoogleOAuth,
  startGoogleOAuth,
} from '../controllers/oauthController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

// Rate limiter: max 10 requests per 15 minutes per IP
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Validation rules
const registerValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ max: 50 }).withMessage('Name cannot exceed 50 characters'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please enter a valid email')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role')
    .optional()
    .isIn(['user', 'recruiter', 'company_admin']).withMessage('Role must be user, recruiter, or company_admin'),
  body('companyId')
    .optional()
    .trim(),
  body('companyName')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('Company name cannot exceed 100 characters'),
];

const loginValidation = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please enter a valid email')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required'),
];

// Routes
router.post('/register', authLimiter, registerValidation, register);
router.post('/login', authLimiter, loginValidation, login);
router.post('/logout', logout);
router.get('/me', protect, getMe);
router.put('/account', protect, updateAccount);
router.put('/profile', protect, updateAccount);
router.put('/change-password', protect, changePassword);
router.get('/oauth/google', startGoogleOAuth);
router.get('/oauth/google/callback', completeGoogleOAuth);

export default router;
