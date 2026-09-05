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
  applicantCount?: number;
  hasApplied?: boolean;
  userApplication?: CandidateApplication | null;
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

// ─── Candidate Job Application Types & APIs ─────────────────────────────────
export type CandidateApplicationStatus =
  | 'pending'
  | 'reviewed'
  | 'shortlisted'
  | 'rejected'
  | 'accepted';

export interface CandidateSocialLink {
  platform: string;
  url: string;
}

export interface CandidateProfileSummary {
  headline?: string;
  phone?: string;
  location?: string;
  bio?: string;
  yearsOfExperience?: number;
  currentCompany?: string;
  currentRole?: string;
  noticePeriod?: string;
  expectedSalary?: string;
  skills?: string[];
  socialLinks?: CandidateSocialLink[];
  education?: string;
}

export interface CandidateResumeSummary {
  personalDetails?: {
    fullName?: string;
    email?: string;
    phone?: string;
    linkedin?: string;
    github?: string;
    portfolio?: string;
  };
  professionalSummary?: string;
  skills?: string[];
  experience?: Array<{
    company: string;
    role: string;
    startDate?: string;
    endDate?: string;
    description?: string;
  }>;
  education?: Array<{
    institution: string;
    degree: string;
    year?: string;
  }>;
  projects?: Array<{
    name: string;
    techStack?: string;
    link?: string;
    description?: string;
  }>;
  selectedTemplate?: string;
}

export interface CandidateApplication {
  _id: string;
  jobPostId: JobPost | string;
  userId:
    | {
        _id: string;
        name: string;
        email: string;
        createdAt?: string;
      }
    | string;
  status: CandidateApplicationStatus;
  recruiterNotes?: string;
  interviewDate?: string;
  candidateProfile?: CandidateProfileSummary | null;
  candidateResume?: CandidateResumeSummary | null;
  createdAt: string;
  updatedAt: string;
}

// Candidate applies for a job post (backend associates userId from session token)
export const applyToJobPost = async (
  jobPostId: string
): Promise<CandidateApplication> => {
  const { data } = await axiosInstance.post<{
    success: boolean;
    message: string;
    data: CandidateApplication;
  }>(`/job-posts/${jobPostId}/apply`, {});
  return data.data;
};

// Candidate withdraws their application for a job post
export const withdrawJobApplication = async (jobPostId: string): Promise<void> => {
  await axiosInstance.delete<{ success: boolean; message: string }>(
    `/job-posts/${jobPostId}/apply`
  );
};

// Check if current user has applied to this job post
export const fetchApplicationStatus = async (
  jobPostId: string
): Promise<{ hasApplied: boolean; application: CandidateApplication | null }> => {
  const { data } = await axiosInstance.get<{
    success: boolean;
    hasApplied: boolean;
    application: CandidateApplication | null;
  }>(`/job-posts/${jobPostId}/application-status`);
  return { hasApplied: data.hasApplied, application: data.application };
};

// Candidate views their submitted applications
export const fetchMySubmittedApplications = async (): Promise<CandidateApplication[]> => {
  const { data } = await axiosInstance.get<{
    success: boolean;
    count: number;
    data: CandidateApplication[];
  }>('/job-posts/applications/my');
  return data.data;
};

// Recruiter fetches applicants for a specific job post
export const fetchJobPostApplications = async (
  jobPostId: string
): Promise<CandidateApplication[]> => {
  const { data } = await axiosInstance.get<{
    success: boolean;
    count: number;
    data: CandidateApplication[];
  }>(`/job-posts/${jobPostId}/applications`);
  return data.data;
};

// Recruiter fetches all applications across their company job posts
export const fetchAllRecruiterApplications = async (params?: {
  jobPostId?: string;
  status?: string;
  search?: string;
}): Promise<CandidateApplication[]> => {
  const { data } = await axiosInstance.get<{
    success: boolean;
    count: number;
    data: CandidateApplication[];
  }>('/job-posts/applications/recruiter', { params });
  return data.data;
};

// Recruiter updates status / notes / interview date for an application
export const updateCandidateApplicationStatus = async (
  applicationId: string,
  status: CandidateApplicationStatus,
  recruiterNotes?: string,
  interviewDate?: string | null
): Promise<CandidateApplication> => {
  const { data } = await axiosInstance.patch<{
    success: boolean;
    message: string;
    data: CandidateApplication;
  }>(`/job-posts/applications/${applicationId}/status`, {
    status,
    recruiterNotes,
    interviewDate,
  });
  return data.data;
};



