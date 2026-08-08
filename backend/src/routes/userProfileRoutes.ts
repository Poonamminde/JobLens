import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { getUserProfile, updateUserProfile } from '../controllers/userProfileController.js';

const router = Router();

// Protect all user profile routes
router.use(protect);

router.get('/', getUserProfile);
router.put('/', updateUserProfile);

export default router;

