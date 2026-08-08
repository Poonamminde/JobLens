import mongoose, { Document, Schema, type Types } from 'mongoose';

export interface ISocialLink {
  platform: string; // 'Naukri' | 'LinkedIn' | 'GitHub' | 'Portfolio' | 'LeetCode' | 'Behance' | 'Dribbble' | 'Medium' | 'Twitter / X' | 'Other'
  url: string;
}

export interface IUserProfile extends Document {
  userId: Types.ObjectId;
  headline?: string;
  phone?: string;
  location?: string;
  bio?: string;
  yearsOfExperience?: number;
  currentCompany?: string;
  currentRole?: string;
  noticePeriod?: string;
  expectedSalary?: string;
  skills: string[];
  socialLinks: ISocialLink[];
  education?: string;
  createdAt: Date;
  updatedAt: Date;
}

const socialLinkSchema = new Schema<ISocialLink>(
  {
    platform: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const userProfileSchema = new Schema<IUserProfile>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    headline: {
      type: String,
      trim: true,
      maxlength: [150, 'Headline cannot exceed 150 characters'],
      default: '',
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    location: {
      type: String,
      trim: true,
      default: '',
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [2000, 'Bio cannot exceed 2000 characters'],
      default: '',
    },
    yearsOfExperience: {
      type: Number,
      min: [0, 'Years of experience cannot be negative'],
      default: 0,
    },
    currentCompany: {
      type: String,
      trim: true,
      default: '',
    },
    currentRole: {
      type: String,
      trim: true,
      default: '',
    },
    noticePeriod: {
      type: String,
      trim: true,
      default: '',
    },
    expectedSalary: {
      type: String,
      trim: true,
      default: '',
    },
    skills: [{ type: String, trim: true }],
    socialLinks: [socialLinkSchema],
    education: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true, collection: 'user_profiles' }
);

const UserProfile = mongoose.model<IUserProfile>('UserProfile', userProfileSchema, 'user_profiles');
export default UserProfile;

