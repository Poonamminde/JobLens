import mongoose, { Document, Schema, type Types } from 'mongoose';

export type WorkplaceType = 'On-site' | 'Hybrid' | 'Remote';
export type JobEmploymentType = 'Full-time' | 'Part-time' | 'Contract' | 'Internship';
export type ExperienceLevel = 'Entry Level' | 'Mid Level' | 'Senior Level' | 'Lead' | 'Executive';
export type JobPostStatus = 'active' | 'closed' | 'draft';

export interface IJobPost extends Document {
  companyId: Types.ObjectId;
  recruiterId: Types.ObjectId;
  title: string;
  description: string;
  location: string;
  workplaceType: WorkplaceType;
  employmentType: JobEmploymentType;
  experienceLevel: ExperienceLevel;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency: string;
  skills: string[];
  openings: number;
  status: JobPostStatus;
  createdAt: Date;
  updatedAt: Date;
}

const jobPostSchema = new Schema<IJobPost>(
  {
    companyId: {
      type: Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      index: true,
    },
    recruiterId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Job location is required'],
      trim: true,
    },
    workplaceType: {
      type: String,
      enum: ['On-site', 'Hybrid', 'Remote'],
      default: 'Hybrid',
    },
    employmentType: {
      type: String,
      enum: ['Full-time', 'Part-time', 'Contract', 'Internship'],
      default: 'Full-time',
    },
    experienceLevel: {
      type: String,
      enum: ['Entry Level', 'Mid Level', 'Senior Level', 'Lead', 'Executive'],
      default: 'Mid Level',
    },
    salaryMin: {
      type: Number,
      min: [0, 'Minimum salary must be non-negative'],
    },
    salaryMax: {
      type: Number,
      min: [0, 'Maximum salary must be non-negative'],
    },
    salaryCurrency: {
      type: String,
      default: 'USD',
      trim: true,
    },
    skills: {
      type: [String],
      default: [],
    },
    openings: {
      type: Number,
      default: 1,
      min: [1, 'At least 1 opening is required'],
    },
    status: {
      type: String,
      enum: ['active', 'closed', 'draft'],
      default: 'active',
      index: true,
    },
  },
  {
    timestamps: true,
    collection: 'job_posts',
  }
);

export default mongoose.model<IJobPost>('JobPost', jobPostSchema);

