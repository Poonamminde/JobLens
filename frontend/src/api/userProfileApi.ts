import axiosInstance from './axiosInstance';

export interface SocialLink {
  platform: string;
  url: string;
}

export interface UserProfile {
  _id?: string;
  userId?: string;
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
  socialLinks: SocialLink[];
  education?: string;
  createdAt?: string;
  updatedAt?: string;
}

// Backwards compatibility alias
export type CandidateProfile = UserProfile;

export const fetchUserProfile = async (): Promise<UserProfile> => {
  const { data } = await axiosInstance.get<{ success: boolean; data: UserProfile }>('/user-profile');
  return data.data;
};

export const updateUserProfile = async (
  payload: Partial<UserProfile> & { name?: string }
): Promise<UserProfile> => {
  const { data } = await axiosInstance.put<{ success: boolean; message: string; data: UserProfile }>(
    '/user-profile',
    payload
  );
  return data.data;
};

// Aliases for backwards compatibility
export const fetchProfile = fetchUserProfile;
export const updateProfile = updateUserProfile;

