import type { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import CandidateApplication, {
  type CandidateApplicationStatus,
} from '../models/CandidateApplication.js';
import JobPost from '../models/JobPost.js';
import Company from '../models/Company.js';
import JobApplication from '../models/JobApplication.js';
import User from '../models/User.js';
import UserProfile from '../models/UserProfile.js';
import Resume from '../models/Resume.js';
import Notification from '../models/Notification.js';
import { AppError } from '../middleware/errorHandler.js';

// ─── Helper: Batch attach candidate UserProfile & latest Resume ─────────────
const attachCandidateDetails = async <T extends object>(
  applications: T[]
): Promise<Array<T & { candidateProfile: unknown; candidateResume: unknown }>> => {
  if (applications.length === 0) return applications as any;

  const userIds = applications
    .map((app: any) =>
      typeof app.userId === 'object' && app.userId !== null
        ? app.userId._id
        : app.userId
    )
    .filter((id): id is mongoose.Types.ObjectId => Boolean(id));

  const [profiles, resumes] = await Promise.all([
    UserProfile.find({ userId: { $in: userIds } }).lean(),
    Resume.find({ userId: { $in: userIds } }).sort({ updatedAt: -1 }).lean(),
  ]);

  const profileMap = new Map<string, unknown>();
  profiles.forEach((p) => profileMap.set(String(p.userId), p));

  const resumeMap = new Map<string, unknown>();
  resumes.forEach((r) => {
    const uId = String(r.userId);
    if (!resumeMap.has(uId)) {
      resumeMap.set(uId, r);
    }
  });

  return applications.map((app: any) => {
    const uId =
      typeof app.userId === 'object' && app.userId !== null
        ? String(app.userId._id)
        : String(app.userId);

    return {
      ...app,
      candidateProfile: profileMap.get(uId) || null,
      candidateResume: resumeMap.get(uId) || null,
    };
  });
};

// ─── POST /api/job-posts/:id/apply ───────────────────────────────────────────
// Candidate applies for an active job post with only jobPostId & userId
export const applyToJobPost = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      next(new AppError('Authentication required to apply', 401));
      return;
    }

    const { id: jobPostId } = req.params;
    if (!jobPostId || !mongoose.isValidObjectId(jobPostId)) {
      next(new AppError('Invalid job post ID', 400));
      return;
    }

    // Candidate can only apply to ACTIVE job posts
    const job = await JobPost.findOne({ _id: jobPostId, status: 'active' });
    if (!job) {
      next(new AppError('Job post not found or is no longer accepting applications', 404));
      return;
    }

    // Check for duplicate application
    const existing = await CandidateApplication.findOne({
      jobPostId: job._id,
      userId: req.user._id,
    });
    if (existing) {
      next(new AppError('You have already applied for this position', 400));
      return;
    }

    // Create CandidateApplication record (storing only jobPostId and userId)
    const application = await CandidateApplication.create({
      jobPostId: job._id,
      userId: req.user._id,
      status: 'pending',
    });

    // Automatically sync into the candidate's personal Job Tracker (JobApplication)
    try {
      const company = await Company.findById(job.companyId).select('companyName').lean();
      const companyName = company?.companyName || 'Verified Company';

      const existingTrackerJob = await JobApplication.findOne({
        userId: req.user._id,
        jobTitle: job.title,
        companyName,
      });

      if (!existingTrackerJob) {
        await JobApplication.create({
          userId: req.user._id,
          jobTitle: job.title,
          companyName,
          jobDescription: job.description,
          jobLocation: job.location,
          employmentType: job.employmentType,
          salaryRange: {
            min: job.salaryMin,
            max: job.salaryMax,
            currency: job.salaryCurrency || 'USD',
          },
          skillsRequired: job.skills || [],
          jobUrl: `${process.env['CLIENT_URL'] || 'http://localhost:5173'}/jobs/${job._id}`,
          platformSource: 'JobLens',
          applicationDate: new Date(),
          status: 'Applied',
          notes: 'Direct application via JobLens Portal',
        });
      } else if (existingTrackerJob.status === 'Saved') {
        existingTrackerJob.status = 'Applied';
        existingTrackerJob.applicationDate = new Date();
        await existingTrackerJob.save();
      }
    } catch (syncErr) {
      console.warn('Could not sync to personal JobApplication tracker:', syncErr);
    }

    await application.populate('jobPostId', 'title location workplaceType employmentType');
    await application.populate('userId', 'name email');

    // Notify recruiter about new applicant
    try {
      if (job.recruiterId) {
        await Notification.create({
          userId: job.recruiterId,
          type: 'new_application',
          title: `New Applicant: ${job.title}`,
          message: `${req.user.name} applied for your opening "${job.title}".`,
          link: `/recruiter/applications?jobPostId=${job._id}`,
        });
      }
    } catch (notifErr) {
      console.warn('Failed to notify recruiter:', notifErr);
    }

    res.status(201).json({
      success: true,
      message: 'Your application has been submitted successfully!',
      data: application,
    });
  } catch (err) {
    next(err);
  }
};

// ─── DELETE /api/job-posts/:id/apply ─────────────────────────────────────────
// Candidate withdraws their application for a job post
export const withdrawJobApplication = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      next(new AppError('Authentication required to withdraw application', 401));
      return;
    }

    const { id: jobPostId } = req.params;
    if (!jobPostId || !mongoose.isValidObjectId(jobPostId)) {
      next(new AppError('Invalid job post ID', 400));
      return;
    }

    const application = await CandidateApplication.findOneAndDelete({
      jobPostId,
      userId: req.user._id,
    });

    if (!application) {
      next(new AppError('Application not found or already withdrawn', 404));
      return;
    }

    // Update personal job tracker entry to 'Rejected' (marked as withdrawn)
    try {
      const job = await JobPost.findById(jobPostId).lean();
      if (job) {
        const trackerJob = await JobApplication.findOne({
          userId: req.user._id,
          $or: [
            { jobTitle: job.title },
            { jobUrl: { $regex: String(job._id) } },
          ],
        });
        if (trackerJob) {
          trackerJob.status = 'Rejected';
          trackerJob.notes = 'Application withdrawn by candidate.';
          await trackerJob.save();
        }

        // Notify recruiter about withdrawal
        if (job.recruiterId) {
          await Notification.create({
            userId: job.recruiterId,
            type: 'general',
            title: `Application Withdrawn: ${job.title}`,
            message: `${req.user.name} has withdrawn their application for "${job.title}".`,
            link: `/recruiter/applications?jobPostId=${job._id}`,
          });
        }
      }
    } catch (syncErr) {
      console.warn('Could not update tracker on withdrawal:', syncErr);
    }

    res.status(200).json({
      success: true,
      message: 'Application withdrawn successfully',
    });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/job-posts/:id/application-status ───────────────────────────────
// Candidate checks if they already applied to this specific job post
export const checkApplicationStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(200).json({ success: true, hasApplied: false, application: null });
      return;
    }

    const { id: jobPostId } = req.params;
    if (!jobPostId || !mongoose.isValidObjectId(jobPostId)) {
      next(new AppError('Invalid job post ID', 400));
      return;
    }

    const application = await CandidateApplication.findOne({
      jobPostId,
      userId: req.user._id,
    })
      .select('status createdAt updatedAt')
      .lean();

    res.status(200).json({
      success: true,
      hasApplied: Boolean(application),
      application: application || null,
    });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/job-posts/applications/my ───────────────────────────────────────
// Candidate views all positions they applied to through JobLens
export const getMyJobApplications = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      next(new AppError('Authentication required', 401));
      return;
    }

    const applications = await CandidateApplication.find({ userId: req.user._id })
      .populate({
        path: 'jobPostId',
        select: 'title location workplaceType employmentType salaryMin salaryMax salaryCurrency status companyId',
        populate: {
          path: 'companyId',
          select: 'companyName logoUrl industry website',
        },
      })
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications,
    });
  } catch (err) {
    next(err);
  }
};

async function resolveHiringCompanyId(user: NonNullable<Request['user']>) {
  if (user.companyId) return user.companyId;
  if (user.role === 'company_admin') {
    const company = await Company.findOne({ adminId: user._id }).select('_id').lean();
    return company?._id ?? null;
  }
  return null;
}

async function canAccessJobApplications(
  user: NonNullable<Request['user']>,
  job: { recruiterId?: unknown; companyId?: unknown }
) {
  const companyId = await resolveHiringCompanyId(user);
  const companyIdStr = String(job.companyId || '');
  if (user.role === 'company_admin') {
    return Boolean(companyId && companyIdStr === companyId.toString());
  }
  const recruiterIdStr = String(job.recruiterId || '');
  return (
    recruiterIdStr === user._id.toString() &&
    (!companyId || companyIdStr === companyId.toString())
  );
}

// ─── GET /api/job-posts/:id/applications ─────────────────────────────────────
// Recruiter fetches applications for their job post; company_admin fetches for any company job post
export const getJobPostApplications = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user || (req.user.role !== 'recruiter' && req.user.role !== 'company_admin')) {
      next(new AppError('Only recruiters and company admins can access job applications', 403));
      return;
    }

    const { id: jobPostId } = req.params;
    if (!jobPostId || !mongoose.isValidObjectId(jobPostId)) {
      next(new AppError('Invalid job post ID', 400));
      return;
    }

    const job = await JobPost.findById(jobPostId).lean();
    if (!job) {
      next(new AppError('Job post not found', 404));
      return;
    }

    if (!(await canAccessJobApplications(req.user, job))) {
      next(new AppError('You are not authorized to view applications for this job post', 403));
      return;
    }

    const applications = await CandidateApplication.find({ jobPostId })
      .populate('userId', 'name email createdAt')
      .populate('jobPostId', 'title location workplaceType')
      .sort({ createdAt: -1 })
      .lean();

    const detailedApps = await attachCandidateDetails(applications);

    res.status(200).json({
      success: true,
      count: detailedApps.length,
      data: detailedApps,
    });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/job-posts/applications/recruiter ───────────────────────────────
// Recruiter fetches applications for their own job posts; company_admin fetches across all company job posts
export const getAllRecruiterApplications = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user || (req.user.role !== 'recruiter' && req.user.role !== 'company_admin')) {
      next(new AppError('Only recruiters and company admins can access job applications', 403));
      return;
    }

    const companyId = await resolveHiringCompanyId(req.user);

    if (req.user.role === 'company_admin' && !companyId) {
      res.status(200).json({
        success: true,
        count: 0,
        data: [],
      });
      return;
    }

    const jobPostFilter: Record<string, unknown> =
      req.user.role === 'company_admin'
        ? { companyId }
        : {
            recruiterId: req.user._id,
            ...(companyId ? { companyId } : {}),
          };

    const recruiterJobs = await JobPost.find(jobPostFilter).select('_id title').lean();
    const jobPostIds = recruiterJobs.map((j) => j._id);

    if (jobPostIds.length === 0) {
      res.status(200).json({
        success: true,
        count: 0,
        data: [],
      });
      return;
    }

    const { jobPostId, status, search } = req.query as {
      jobPostId?: string;
      status?: string;
      search?: string;
    };

    const filter: Record<string, unknown> = {
      jobPostId: { $in: jobPostIds },
    };

    if (jobPostId && mongoose.isValidObjectId(jobPostId)) {
      filter['jobPostId'] = jobPostId;
    }

    if (
      status &&
      ['pending', 'reviewed', 'shortlisted', 'rejected', 'accepted'].includes(status)
    ) {
      filter['status'] = status;
    }

    // If search is provided, filter matching users first
    if (search && search.trim()) {
      const escaped = search.trim().replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      const matchingUsers = await User.find({
        $or: [{ name: regex }, { email: regex }],
      }).select('_id');
      filter['userId'] = { $in: matchingUsers.map((u) => u._id) };
    }

    const applications = await CandidateApplication.find(filter)
      .populate('jobPostId', 'title location workplaceType employmentType status openings salaryMin salaryMax salaryCurrency')
      .populate('userId', 'name email createdAt')
      .sort({ createdAt: -1 })
      .lean();

    const detailedApps = await attachCandidateDetails(applications);

    res.status(200).json({
      success: true,
      count: detailedApps.length,
      data: detailedApps,
    });
  } catch (err) {
    next(err);
  }
};

// ─── PATCH /api/job-posts/applications/:applicationId/status ─────────────────
// Recruiter updates an application's hiring status
export const updateApplicationStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user || (req.user.role !== 'recruiter' && req.user.role !== 'company_admin')) {
      next(new AppError('Only recruiters and company admins can update application statuses', 403));
      return;
    }

    const { applicationId } = req.params;
    if (!applicationId || !mongoose.isValidObjectId(applicationId)) {
      next(new AppError('Invalid application ID', 400));
      return;
    }

    const application = await CandidateApplication.findById(applicationId);
    if (!application) {
      next(new AppError('Application not found', 404));
      return;
    }

    // Verify recruiter owns this job post or company_admin belongs to the same company
    const job = await JobPost.findById(application.jobPostId).lean();
    if (!job) {
      next(new AppError('Associated job post not found', 404));
      return;
    }

    if (!(await canAccessJobApplications(req.user, job))) {
      next(new AppError('You are not authorized to manage this application', 403));
      return;
    }

    const { status, recruiterNotes, interviewDate } = req.body as {
      status?: CandidateApplicationStatus;
      recruiterNotes?: string;
      interviewDate?: string | null;
    };

    if (
      status &&
      ['pending', 'reviewed', 'shortlisted', 'rejected', 'accepted'].includes(status)
    ) {
      application.status = status;
    }

    if (recruiterNotes !== undefined) {
      application.recruiterNotes = recruiterNotes.trim();
    }

    if (interviewDate !== undefined) {
      application.interviewDate = interviewDate ? new Date(interviewDate) : undefined;
    }

    await application.save();

    // ─── Two-Way Status Sync: Reflect recruiter decision into candidate Job Tracker ───
    try {
      const trackerStatusMap: Record<CandidateApplicationStatus, string> = {
        pending: 'Applied',
        reviewed: 'Applied',
        shortlisted: 'Interview Scheduled',
        accepted: 'Offer Received',
        rejected: 'Rejected',
      };

      const targetTrackerStatus = trackerStatusMap[application.status];

      const company = await Company.findById(job.companyId).select('companyName').lean();
      const companyName = company?.companyName || 'Verified Company';

      const trackerJob = await JobApplication.findOne({
        userId: application.userId,
        $or: [
          { jobTitle: job.title, companyName },
          { jobUrl: { $regex: String(job._id) } },
        ],
      });

      if (trackerJob) {
        trackerJob.status = targetTrackerStatus as any;
        const interviewNote = application.interviewDate
          ? ` Interview scheduled on ${new Date(application.interviewDate).toLocaleDateString()}.`
          : '';
        trackerJob.notes = `Application status updated to "${application.status}" by recruiter.${interviewNote}`;
        await trackerJob.save();
      }

      // Notify candidate in-app
      const stageLabels: Record<CandidateApplicationStatus, string> = {
        pending: 'Pending Review',
        reviewed: 'Reviewed',
        shortlisted: 'Shortlisted',
        accepted: 'Offer Accepted',
        rejected: 'Not Selected',
      };

      const stageText = stageLabels[application.status] || application.status;
      const interviewMsg = application.interviewDate
        ? ` Interview scheduled on ${new Date(application.interviewDate).toLocaleDateString()}.`
        : '';

      await Notification.create({
        userId: application.userId,
        type: 'status_update',
        title: `Application Update: ${job.title}`,
        message: `Your application at ${companyName} for "${job.title}" has been updated to "${stageText}".${interviewMsg}`,
        link: '/tracker',
      });
    } catch (trackerSyncErr) {
      console.warn('Could not mirror status or notify candidate:', trackerSyncErr);
    }

    await application.populate('jobPostId', 'title location workplaceType employmentType');
    await application.populate('userId', 'name email');

    res.status(200).json({
      success: true,
      message: 'Application status updated successfully',
      data: application,
    });
  } catch (err) {
    next(err);
  }
};
