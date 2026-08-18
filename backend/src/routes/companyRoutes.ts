import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
  getMyCompany,
  updateMyCompany,
  getCompanyById,
  getRecruiterRequests,
  handleRecruiterRequest,
  getRegisteredCompanies,
} from '../controllers/companyController.js';

const router = Router();

// ─── Public routes (must precede /:id) ──────────────────────────────────────
router.get('/registered-companies', getRegisteredCompanies);

// ─── Company Admin Management (must precede /:id) ──────────────────────────
router.get('/me', protect, authorize('company_admin'), getMyCompany);
router.put('/me', protect, authorize('company_admin'), updateMyCompany);
router.get('/recruiter-requests', protect, authorize('company_admin'), getRecruiterRequests);
router.put('/recruiter-requests/:requestId', protect, authorize('company_admin'), handleRecruiterRequest);

// ─── Public / Read-Only Route ───────────────────────────────────────────────
router.get('/:id', getCompanyById);

export default router;

