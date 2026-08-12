import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
  getMyCompanyProfile,
  updateMyCompanyProfile,
  getCompanyProfileById,
} from '../controllers/companyProfileController.js';

const router = Router();

// ─── Company Admin Management (must precede /:id) ──────────────────────────
router.get('/me', protect, authorize('company_admin'), getMyCompanyProfile);
router.put('/me', protect, authorize('company_admin'), updateMyCompanyProfile);

// ─── Public / Read-Only Route ───────────────────────────────────────────────
router.get('/:id', getCompanyProfileById);

export default router;

