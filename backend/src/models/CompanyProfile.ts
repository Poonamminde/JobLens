import mongoose, { Document, Schema, type Types } from 'mongoose';

export interface ICompanySocialLink {
  platform: string; // 'LinkedIn' | 'Twitter / X' | 'GitHub' | 'Website' | 'Facebook' | 'Instagram' | 'Other'
  url: string;
}

export interface ICompanyProfile extends Document {
  adminId: Types.ObjectId;
  companyName: string;
  tagline?: string;
  description?: string;
  website?: string;
  industry?: string;
  companySize?: string;
  headquarters?: string;
  foundedYear?: number;
  logoUrl?: string;
  coverImageUrl?: string;
  contactEmail?: string;
  contactPhone?: string;
  socialLinks: ICompanySocialLink[];
  locations: string[];
  benefits: string[];
  createdAt: Date;
  updatedAt: Date;
}

const companySocialLinkSchema = new Schema<ICompanySocialLink>(
  {
    platform: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const companyProfileSchema = new Schema<ICompanyProfile>(
  {
    adminId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [100, 'Company name cannot exceed 100 characters'],
    },
    tagline: {
      type: String,
      trim: true,
      maxlength: [200, 'Tagline cannot exceed 200 characters'],
      default: '',
    },
    description: {
      type: String,
      trim: true,
      maxlength: [3000, 'Description cannot exceed 3000 characters'],
      default: '',
    },
    website: {
      type: String,
      trim: true,
      default: '',
    },
    industry: {
      type: String,
      trim: true,
      default: '',
    },
    companySize: {
      type: String,
      trim: true,
      default: '',
    },
    headquarters: {
      type: String,
      trim: true,
      default: '',
    },
    foundedYear: {
      type: Number,
      min: [1800, 'Founded year cannot be before 1800'],
      max: [new Date().getFullYear() + 1, 'Founded year cannot be in the future'],
    },
    logoUrl: {
      type: String,
      trim: true,
      default: '',
    },
    coverImageUrl: {
      type: String,
      trim: true,
      default: '',
    },
    contactEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    contactPhone: {
      type: String,
      trim: true,
      default: '',
    },
    socialLinks: [companySocialLinkSchema],
    locations: [{ type: String, trim: true }],
    benefits: [{ type: String, trim: true }],
  },
  { timestamps: true, collection: 'company_profiles' }
);

const CompanyProfile = mongoose.model<ICompanyProfile>(
  'CompanyProfile',
  companyProfileSchema,
  'company_profiles'
);

export default CompanyProfile;

