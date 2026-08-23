import type { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import JobPost from '../models/JobPost.js';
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

    res.status(200).json({
      success: true,
      count: jobs.length,
      data: jobs,
    });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/job-posts/:id ───────────────────────────────────────────────────
// Recruiter fetches a specific job post belonging to their company
export const getJobPostById = async (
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

    const job = await JobPost.findById(id)
      .populate('recruiterId', 'name email createdAt')
      .populate('companyId', 'companyName industry logoUrl')
      .lean();

    if (!job) {
      next(new AppError('Job post not found', 404));
      return;
    }

    const recruiterObj = job.recruiterId as unknown as { _id?: unknown };
    const recruiterIdStr = recruiterObj?._id ? String(recruiterObj._id) : String(job.recruiterId || '');

    const companyObj = job.companyId as unknown as { _id?: unknown };
    const companyIdStr = companyObj?._id ? String(companyObj._id) : String(job.companyId || '');

    if (
      !user.companyId ||
      companyIdStr !== user.companyId.toString() ||
      recruiterIdStr !== user._id.toString()
    ) {
      next(new AppError('You are only authorized to view your own job posts', 403));
      return;
    }

    res.status(200).json({
      success: true,
      data: job,
    });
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

