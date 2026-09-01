import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
  createJobPost,
  getJobPosts,
  getJobPostById,
  updateJobPost,
  deleteJobPost,
} from '../controllers/jobPostController.js';

const router = Router();

// All routes require authentication
router.use(protect);

router.route('/')
  .get(getJobPosts)
  .post(authorize('recruiter'), createJobPost);

router.route('/:id')
  .get(getJobPostById)
  .put(authorize('recruiter'), updateJobPost)
  .delete(authorize('recruiter'), deleteJobPost);

export default router;
