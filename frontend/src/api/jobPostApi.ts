import axiosInstance from './axiosInstance';

export type WorkplaceType = 'On-site' | 'Hybrid' | 'Remote';
export type JobEmploymentType = 'Full-time' | 'Part-time' | 'Contract' | 'Internship';
export type ExperienceLevel = 'Entry Level' | 'Mid Level' | 'Senior Level' | 'Lead' | 'Executive';
export type JobPostStatus = 'active' | 'closed' | 'draft';

export interface RecruiterSummary {
  _id: string;
  name: string;
  email: string;
  createdAt?: string;
}

export interface CompanySummary {
  _id: string;
  companyName: string;
  industry?: string;
  logoUrl?: string;
  website?: string;
  tagline?: string;
  headquarters?: string;
  locations?: string[];
  description?: string;
  benefits?: string[];
}

export interface JobPost {
  _id: string;
  companyId: CompanySummary | string;
  recruiterId: RecruiterSummary;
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
  createdAt: string;
  updatedAt: string;
}

export interface JobPostInput {
  title: string;
  description: string;
  location: string;
  workplaceType: WorkplaceType;
  employmentType: JobEmploymentType;
  experienceLevel: ExperienceLevel;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency?: string;
  skills: string[];
  openings?: number;
  status?: JobPostStatus;
}

export const fetchMyJobPosts = async (params?: {
  status?: string;
  search?: string;
}): Promise<JobPost[]> => {
  const { data } = await axiosInstance.get<{
    success: boolean;
    count: number;
    data: JobPost[];
  }>('/job-posts', { params });
  return data.data;
};

export const fetchCompanyJobPosts = fetchMyJobPosts;

export const fetchJobPostById = async (id: string): Promise<JobPost> => {
  const { data } = await axiosInstance.get<{
    success: boolean;
    data: JobPost;
  }>(`/job-posts/${id}`);
  return data.data;
};

export const createJobPost = async (payload: JobPostInput): Promise<JobPost> => {
  const { data } = await axiosInstance.post<{
    success: boolean;
    message: string;
    data: JobPost;
  }>('/job-posts', payload);
  return data.data;
};

export const updateJobPost = async (
  id: string,
  payload: Partial<JobPostInput>
): Promise<JobPost> => {
  const { data } = await axiosInstance.put<{
    success: boolean;
    message: string;
    data: JobPost;
  }>(`/job-posts/${id}`, payload);
  return data.data;
};

export const deleteJobPost = async (id: string): Promise<void> => {
  await axiosInstance.delete(`/job-posts/${id}`);
};

export interface PublicJobFilterParams {
  search?: string;
  workplaceType?: string;
  employmentType?: string;
  experienceLevel?: string;
}

export const fetchExploreJobPosts = async (
  params?: PublicJobFilterParams
): Promise<JobPost[]> => {
  const { data } = await axiosInstance.get<{
    success: boolean;
    count: number;
    data: JobPost[];
  }>('/job-posts', { params: { ...params, scope: 'public' } });
  return data.data;
};

export const fetchExploreJobPostById = async (id: string): Promise<JobPost> => {
  const { data } = await axiosInstance.get<{
    success: boolean;
    data: JobPost;
  }>(`/job-posts/${id}`);
  return data.data;
};


