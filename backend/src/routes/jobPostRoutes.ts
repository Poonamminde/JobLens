import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
  createJobPost,
  getJobPosts,
  getJobPostById,
  updateJobPost,
  deleteJobPost,
} from '../controllers/jobPostController.js';
import {
  applyToJobPost,
  withdrawJobApplication,
  checkApplicationStatus,
  getMyJobApplications,
  getJobPostApplications,
  getAllRecruiterApplications,
  updateApplicationStatus,
} from '../controllers/candidateApplicationController.js';

const router = Router();

// All routes require authentication
router.use(protect);

// ─── Application Submissions Routes (Declared before generic /:id) ────────────
router.get('/applications/my', getMyJobApplications);
router.get('/applications/recruiter', authorize('recruiter'), getAllRecruiterApplications);
router.patch('/applications/:applicationId/status', authorize('recruiter'), updateApplicationStatus);

// ─── Job Post CRUD Routes ─────────────────────────────────────────────────────
router.route('/')
  .get(getJobPosts)
  .post(authorize('recruiter'), createJobPost);

router.route('/:id')
  .get(getJobPostById)
  .put(authorize('recruiter'), updateJobPost)
  .delete(authorize('recruiter'), deleteJobPost);

// ─── Per-Job Applications Routes ─────────────────────────────────────────────
router.post('/:id/apply', applyToJobPost);
router.delete('/:id/apply', withdrawJobApplication);
router.get('/:id/application-status', checkApplicationStatus);
router.get('/:id/applications', authorize('recruiter'), getJobPostApplications);

export default router;
