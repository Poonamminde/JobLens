import mongoose, { Document, Schema, type Types } from 'mongoose';

export type RecruiterApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface IRecruiterApprovalRequest extends Document {
  recruiterId: Types.ObjectId;
  companyId: Types.ObjectId;
  companyAdminId?: Types.ObjectId;
  status: RecruiterApprovalStatus;
  requestedAt: Date;
  resolvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const recruiterApprovalRequestSchema = new Schema<IRecruiterApprovalRequest>(
  {
    recruiterId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    companyId: {
      type: Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      index: true,
    },
    companyAdminId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    requestedAt: {
      type: Date,
      default: Date.now,
    },
    resolvedAt: {
      type: Date,
    },
  },
  { timestamps: true, collection: 'recruiter_approval_requests' }
);

const RecruiterApprovalRequest = mongoose.model<IRecruiterApprovalRequest>(
  'RecruiterApprovalRequest',
  recruiterApprovalRequestSchema,
  'recruiter_approval_requests'
);

export default RecruiterApprovalRequest;

