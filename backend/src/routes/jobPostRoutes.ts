import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
  createJobPost,
  getCompanyJobPosts,
  getJobPostById,
  updateJobPost,
  deleteJobPost,
} from '../controllers/jobPostController.js';

const router = Router();

// All routes are strictly for recruiters only as requested
router.use(protect, authorize('recruiter'));

router.route('/')
  .post(createJobPost)
  .get(getCompanyJobPosts);

router.route('/:id')
  .get(getJobPostById)
  .put(updateJobPost)
  .delete(deleteJobPost);

export default router;

