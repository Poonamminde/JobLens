import type { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import Company, { type ICompany } from '../models/Company.js';
import RecruiterApprovalRequest from '../models/RecruiterApprovalRequest.js';
import User from '../models/User.js';
import { AppError } from '../middleware/errorHandler.js';

function getUserId(req: Request): mongoose.Types.ObjectId {
  if (!req.user) throw new AppError('Not authorized', 401);
  return req.user._id as mongoose.Types.ObjectId;
}

// ─── GET /api/companies/me ───────────────────────────────────────────────────
// Get authenticated company_admin's company (auto-initializes if new)
export const getMyCompany = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const adminId = getUserId(req);

    let company = await Company.findOne({ adminId }).lean();

    if (!company) {
      const createdCompany = await Company.create({
        adminId,
        companyName: 'My Company',
        locations: [],
        benefits: [],
        socialLinks: [],
      });
      company = createdCompany.toObject();

      // Ensure companyId is assigned on admin user
      await User.findByIdAndUpdate(adminId, { companyId: createdCompany._id });
    }

    res.status(200).json({
      success: true,
      data: company,
    });
  } catch (err) {
    next(err);
  }
};

// ─── PUT /api/companies/me ───────────────────────────────────────────────────
// Update authenticated company_admin's company details
export const updateMyCompany = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const adminId = getUserId(req);
    const { ...fields } = req.body as Partial<ICompany>;

    const updated = await Company.findOneAndUpdate(
      { adminId },
      { $set: fields },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    if (updated?._id) {
      await User.findByIdAndUpdate(adminId, { companyId: updated._id });
    }

    res.status(200).json({
      success: true,
      message: 'Company updated successfully',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/companies/:id ──────────────────────────────────────────────────
// Publicly fetch any company by ID or adminId
export const getCompanyById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!id || !mongoose.isValidObjectId(id)) {
      next(new AppError('Invalid company ID', 400));
      return;
    }

    let company = await Company.findById(id).lean();
    if (!company) {
      company = await Company.findOne({ adminId: id }).lean();
    }

    if (!company) {
      next(new AppError('Company not found', 404));
      return;
    }

    res.status(200).json({
      success: true,
      data: company,
    });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/companies/recruiter-requests ───────────────────────────────────
// Company admin fetches all recruiter requests for their company
export const getRecruiterRequests = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const adminId = getUserId(req);
    const company = await Company.findOne({
      $or: [
        { adminId },
        ...(req.user?.companyId ? [{ _id: req.user.companyId }] : []),
      ],
    }).lean();

    if (!company) {
      res.status(200).json({ success: true, data: [] });
      return;
    }

    const requests = await RecruiterApprovalRequest.find({
      $or: [{ companyId: company._id }, { companyAdminId: adminId }],
    })
      .populate('recruiterId', 'name email createdAt')
      .populate('companyId', 'companyName industry logoUrl')
      .sort({ requestedAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      data: requests,
    });
  } catch (err) {
    next(err);
  }
};

// ─── PUT /api/companies/recruiter-requests/:requestId ────────────────────────
// Company admin approves or rejects a recruiter request
export const handleRecruiterRequest = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const adminId = getUserId(req);
    const { requestId } = req.params;
    const { status } = req.body as { status: 'approved' | 'rejected' };

    if (!status || !['approved', 'rejected'].includes(status)) {
      next(new AppError('Status must be either approved or rejected', 400));
      return;
    }

    if (!requestId || !mongoose.isValidObjectId(requestId)) {
      next(new AppError('Invalid request ID', 400));
      return;
    }

    const request = await RecruiterApprovalRequest.findById(requestId);
    if (!request) {
      next(new AppError('Recruiter request not found', 404));
      return;
    }

    request.status = status;
    request.companyAdminId = adminId;
    request.resolvedAt = new Date();
    await request.save();

    // If accepted then add companyId for recruiter else null
    if (status === 'approved') {
      await User.findByIdAndUpdate(request.recruiterId, {
        companyId: request.companyId,
      });
    } else {
      await User.findByIdAndUpdate(request.recruiterId, {
        companyId: null,
      });
    }

    const updated = await RecruiterApprovalRequest.findById(requestId)
      .populate('recruiterId', 'name email createdAt')
      .populate('companyId', 'companyName industry logoUrl')
      .lean();

    res.status(200).json({
      success: true,
      message: `Recruiter request has been ${status}`,
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/companies/registered-companies ─────────────────────────────────
// Public list of existing companies registered on JobLens
export const getRegisteredCompanies = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const companies = await Company.find({}, 'companyName industry logoUrl headquarters')
      .sort({ companyName: 1 })
      .lean();

    res.status(200).json({
      success: true,
      data: companies,
    });
  } catch (err) {
    next(err);
  }
};

