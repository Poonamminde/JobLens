import type { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import JobPost from '../models/JobPost.js';
import Company from '../models/Company.js';
import CandidateApplication from '../models/CandidateApplication.js';
import { AppError } from '../middleware/errorHandler.js';

function getRecruiterUser(req: Request) {
  if (!req.user) throw new AppError('Not authorized', 401);
  if (req.user.role !== 'recruiter') {
    throw new AppError('Only recruiters can access job posting features', 403);
  }
  return req.user;
}

// ─── POST /api/job-posts ──────────────────────────────────────────────────────
// Recruiter creates a new job post for their approved company
export const createJobPost = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = getRecruiterUser(req);

    if (!user.companyId) {
      next(
        new AppError(
          'You must be an approved company recruiter to create job postings. Please wait for company admin approval.',
          403
        )
      );
      return;
    }

    const {
      title,
      description,
      location,
      workplaceType,
      employmentType,
      experienceLevel,
      salaryMin,
      salaryMax,
      salaryCurrency,
      skills,
      openings,
      status,
    } = req.body as {
      title?: string;
      description?: string;
      location?: string;
      workplaceType?: 'On-site' | 'Hybrid' | 'Remote';
      employmentType?: 'Full-time' | 'Part-time' | 'Contract' | 'Internship';
      experienceLevel?: 'Entry Level' | 'Mid Level' | 'Senior Level' | 'Lead' | 'Executive';
      salaryMin?: number | string;
      salaryMax?: number | string;
      salaryCurrency?: string;
      skills?: string[];
      openings?: number | string;
      status?: 'active' | 'closed' | 'draft';
    };

    if (!title || !title.trim()) {
      next(new AppError('Job title is required', 400));
      return;
    }
    if (!description || !description.trim()) {
      next(new AppError('Job description is required', 400));
      return;
    }
    if (!location || !location.trim()) {
      next(new AppError('Job location is required', 400));
      return;
    }

    const job = await JobPost.create({
      companyId: user.companyId,
      recruiterId: user._id,
      title: title.trim(),
      description: description.trim(),
      location: location.trim(),
      workplaceType: workplaceType || 'Hybrid',
      employmentType: employmentType || 'Full-time',
      experienceLevel: experienceLevel || 'Mid Level',
      salaryMin: salaryMin !== undefined && salaryMin !== '' ? Number(salaryMin) : undefined,
      salaryMax: salaryMax !== undefined && salaryMax !== '' ? Number(salaryMax) : undefined,
      salaryCurrency: salaryCurrency?.trim() || 'USD',
      skills: Array.isArray(skills) ? skills.map((s) => s.trim()).filter(Boolean) : [],
      openings: openings ? Math.max(1, Number(openings)) : 1,
      status: status || 'active',
    });

    await job.populate('recruiterId', 'name email');
    await job.populate('companyId', 'companyName industry logoUrl');

    res.status(201).json({
      success: true,
      message: 'Job post created successfully',
      data: job,
    });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/job-posts ───────────────────────────────────────────────────────
// Recruiter views their own job posts (only their own postings from their company)
export const getCompanyJobPosts = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = getRecruiterUser(req);

    if (!user.companyId) {
      res.status(200).json({
        success: true,
        count: 0,
        data: [],
        message: 'No company affiliated. Please request to join a company first.',
      });
      return;
    }

    const { status, search } = req.query as {
      status?: string;
      search?: string;
    };

    // Recruiter can only see their own job posts
    const filter: Record<string, unknown> = {
      companyId: user.companyId,
      recruiterId: user._id,
    };

    if (status && ['active', 'closed', 'draft'].includes(status)) {
      filter['status'] = status;
    }

    if (search && search.trim()) {
      const escaped = search.trim().replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter['$or'] = [
        { title: regex },
        { location: regex },
        { skills: { $elemMatch: { $regex: regex } } },
      ];
    }

    const jobs = await JobPost.find(filter)
      .populate('recruiterId', 'name email createdAt')
      .populate('companyId', 'companyName industry logoUrl')
      .sort({ createdAt: -1 })
      .lean();

    const jobIds = jobs.map((j) => j._id);
    const appCounts = await CandidateApplication.aggregate([
      { $match: { jobPostId: { $in: jobIds } } },
      { $group: { _id: '$jobPostId', count: { $sum: 1 } } },
    ]);
    const countsMap = new Map<string, number>();
    appCounts.forEach((ac) => {
      countsMap.set(String(ac._id), ac.count);
    });

    const jobsWithCounts = jobs.map((j) => ({
      ...j,
      applicantCount: countsMap.get(String(j._id)) || 0,
    }));

    res.status(200).json({
      success: true,
      count: jobsWithCounts.length,
      data: jobsWithCounts,
    });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/job-posts/:id ───────────────────────────────────────────────────
// Fetches a specific job post (active for all authenticated users; draft/closed for the owner recruiter)
export const getJobPostById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!id || !mongoose.isValidObjectId(id)) {
      next(new AppError('Invalid job post ID', 400));
      return;
    }

    const job = await JobPost.findById(id)
      .populate('recruiterId', 'name email createdAt')
      .populate('companyId', 'companyName industry logoUrl website tagline headquarters locations description benefits')
      .lean();

    if (!job) {
      next(new AppError('Job post not found', 404));
      return;
    }

    // Active job posts are visible to all authenticated users
    if (job.status === 'active') {
      let hasApplied = false;
      let userApplication = null;
      if (req.user && req.user._id) {
        const app = await CandidateApplication.findOne({
          jobPostId: job._id,
          userId: req.user._id,
        })
          .select('_id status createdAt updatedAt')
          .lean();
        hasApplied = Boolean(app);
        userApplication = app || null;
      }

      res.status(200).json({
        success: true,
        data: {
          ...job,
          hasApplied,
          userApplication,
        },
      });
      return;
    }

    // Draft or closed job posts are only visible to the authoring recruiter
    if (req.user && req.user.role === 'recruiter') {
      const recruiterObj = job.recruiterId as unknown as { _id?: unknown };
      const recruiterIdStr = recruiterObj?._id ? String(recruiterObj._id) : String(job.recruiterId || '');
      if (recruiterIdStr === req.user._id.toString()) {
        res.status(200).json({
          success: true,
          data: job,
        });
        return;
      }
    }

    next(new AppError('Job post not found or no longer active', 404));
  } catch (err) {
    next(err);
  }
};

// ─── PUT /api/job-posts/:id ───────────────────────────────────────────────────
// Recruiter updates a job post for their company
export const updateJobPost = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = getRecruiterUser(req);
    const { id } = req.params;

    if (!id || !mongoose.isValidObjectId(id)) {
      next(new AppError('Invalid job post ID', 400));
      return;
    }

    const job = await JobPost.findById(id);
    if (!job) {
      next(new AppError('Job post not found', 404));
      return;
    }

    if (
      !user.companyId ||
      job.companyId.toString() !== user.companyId.toString() ||
      job.recruiterId.toString() !== user._id.toString()
    ) {
      next(new AppError('You are only authorized to edit your own job posts', 403));
      return;
    }

    const updatableFields = [
      'title',
      'description',
      'location',
      'workplaceType',
      'employmentType',
      'experienceLevel',
      'salaryMin',
      'salaryMax',
      'salaryCurrency',
      'skills',
      'openings',
      'status',
    ];

    for (const field of updatableFields) {
      if (req.body[field] !== undefined) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (job as any)[field] = req.body[field];
      }
    }

    await job.save();
    await job.populate('recruiterId', 'name email');
    await job.populate('companyId', 'companyName industry logoUrl');

    res.status(200).json({
      success: true,
      message: 'Job post updated successfully',
      data: job,
    });
  } catch (err) {
    next(err);
  }
};

// ─── DELETE /api/job-posts/:id ────────────────────────────────────────────────
// Recruiter deletes a job post belonging to their company
export const deleteJobPost = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = getRecruiterUser(req);
    const { id } = req.params;

    if (!id || !mongoose.isValidObjectId(id)) {
      next(new AppError('Invalid job post ID', 400));
      return;
    }

    const job = await JobPost.findById(id);
    if (!job) {
      next(new AppError('Job post not found', 404));
      return;
    }

    if (
      !user.companyId ||
      job.companyId.toString() !== user.companyId.toString() ||
      job.recruiterId.toString() !== user._id.toString()
    ) {
      next(new AppError('You are only authorized to delete your own job posts', 403));
      return;
    }

    await job.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Job post deleted successfully',
    });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/job-posts/explore ───────────────────────────────────────────────
// User/Candidate explores all active job posts across companies
export const getPublicJobPosts = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const {
      search,
      workplaceType,
      employmentType,
      experienceLevel,
    } = req.query as {
      search?: string;
      workplaceType?: string;
      employmentType?: string;
      experienceLevel?: string;
    };

    // Candidates only see ACTIVE postings
    const filter: Record<string, unknown> = {
      status: 'active',
    };

    if (workplaceType && ['On-site', 'Hybrid', 'Remote'].includes(workplaceType)) {
      filter['workplaceType'] = workplaceType;
    }

    if (employmentType && ['Full-time', 'Part-time', 'Contract', 'Internship'].includes(employmentType)) {
      filter['employmentType'] = employmentType;
    }

    if (
      experienceLevel &&
      ['Entry Level', 'Mid Level', 'Senior Level', 'Lead', 'Executive'].includes(experienceLevel)
    ) {
      filter['experienceLevel'] = experienceLevel;
    }

    if (search && search.trim()) {
      const escaped = search.trim().replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');

      // Also match company names
      const matchingCompanies = await Company.find({ companyName: regex })
        .select('_id')
        .lean();
      const matchingCompanyIds = matchingCompanies.map((c) => c._id);

      const orConditions: Record<string, unknown>[] = [
        { title: regex },
        { location: regex },
        { skills: { $elemMatch: { $regex: regex } } },
      ];

      if (matchingCompanyIds.length > 0) {
        orConditions.push({ companyId: { $in: matchingCompanyIds } });
      }

      filter['$or'] = orConditions;
    }

    const jobs = await JobPost.find(filter)
      .populate('companyId', 'companyName industry logoUrl website tagline headquarters locations')
      .populate('recruiterId', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    // Check which jobs the current authenticated user has already applied for
    const jobIds = jobs.map((j) => j._id);
    let appliedJobIds = new Set<string>();

    if (req.user && req.user._id) {
      const myApplications = await CandidateApplication.find({
        userId: req.user._id,
        jobPostId: { $in: jobIds },
      })
        .select('jobPostId')
        .lean();

      appliedJobIds = new Set(myApplications.map((app) => String(app.jobPostId)));
    }

    const jobsWithApplied = jobs.map((j) => ({
      ...j,
      hasApplied: appliedJobIds.has(String(j._id)),
    }));

    res.status(200).json({
      success: true,
      count: jobsWithApplied.length,
      data: jobsWithApplied,
    });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/job-posts/explore/:id ───────────────────────────────────────────
// User/Candidate views full details of an active job post
export const getPublicJobPostById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!id || !mongoose.isValidObjectId(id)) {
      next(new AppError('Invalid job post ID', 400));
      return;
    }

    const job = await JobPost.findOne({ _id: id, status: 'active' })
      .populate('companyId', 'companyName industry logoUrl website tagline headquarters locations description benefits')
      .populate('recruiterId', 'name email')
      .lean();

    if (!job) {
      next(new AppError('Job post not found or no longer active', 404));
      return;
    }

    let hasApplied = false;
    let userApplication = null;
    if (req.user && req.user._id) {
      const app = await CandidateApplication.findOne({
        jobPostId: job._id,
        userId: req.user._id,
      })
        .select('_id status createdAt updatedAt')
        .lean();
      hasApplied = Boolean(app);
      userApplication = app || null;
    }

    res.status(200).json({
      success: true,
      data: {
        ...job,
        hasApplied,
        userApplication,
      },
    });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/job-posts ───────────────────────────────────────────────────────
// Dispatches to recruiter's own posts or public active posts
export const getJobPosts = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  // If user is candidate, or if public/explore view is explicitly requested
  if (req.user?.role !== 'recruiter' || req.query['scope'] === 'public' || req.query['explore'] === 'true') {
    return getPublicJobPosts(req, res, next);
  }
  return getCompanyJobPosts(req, res, next);
};



