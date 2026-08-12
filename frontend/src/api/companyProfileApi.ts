import axiosInstance from './axiosInstance';

export interface CompanySocialLink {
  platform: string;
  url: string;
}

export interface CompanyProfile {
  _id?: string;
  adminId?: string;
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
  socialLinks: CompanySocialLink[];
  locations: string[];
  benefits: string[];
  createdAt?: string;
  updatedAt?: string;
}

export const fetchMyCompanyProfile = async (): Promise<CompanyProfile> => {
  const { data } = await axiosInstance.get<{ success: boolean; data: CompanyProfile }>('/company-profile/me');
  return data.data;
};

export const updateMyCompanyProfile = async (
  payload: Partial<CompanyProfile>
): Promise<CompanyProfile> => {
  const { data } = await axiosInstance.put<{ success: boolean; message: string; data: CompanyProfile }>(
    '/company-profile/me',
    payload
  );
  return data.data;
};

export const fetchCompanyProfileById = async (id: string): Promise<CompanyProfile> => {
  const { data } = await axiosInstance.get<{ success: boolean; data: CompanyProfile }>(`/company-profile/${id}`);
  return data.data;
};

