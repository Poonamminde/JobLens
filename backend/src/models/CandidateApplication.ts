import mongoose, { Document, Schema, type Types } from 'mongoose';

export type CandidateApplicationStatus =
  | 'pending'
  | 'reviewed'
  | 'shortlisted'
  | 'rejected'
  | 'accepted';

export interface ICandidateApplication extends Document {
  jobPostId: Types.ObjectId;
  userId: Types.ObjectId;
  status: CandidateApplicationStatus;
  recruiterNotes?: string;
  interviewDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const candidateApplicationSchema = new Schema<ICandidateApplication>(
  {
    jobPostId: {
      type: Schema.Types.ObjectId,
      ref: 'JobPost',
      required: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'shortlisted', 'rejected', 'accepted'],
      default: 'pending',
      index: true,
    },
    recruiterNotes: {
      type: String,
      trim: true,
      default: '',
    },
    interviewDate: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Prevent duplicate application by same user for same job post
candidateApplicationSchema.index({ jobPostId: 1, userId: 1 }, { unique: true });

const CandidateApplication = mongoose.model<ICandidateApplication>(
  'CandidateApplication',
  candidateApplicationSchema
);

export default CandidateApplication;
