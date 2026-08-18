import axiosInstance from './axiosInstance';

export interface CompanySocialLink {
  platform: string;
  url: string;
}

export interface Company {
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

export type CompanyProfile = Company;

export interface RecruiterRequestItem {
  _id: string;
  recruiterId: {
    _id: string;
    name: string;
    email: string;
    recruiterStatus?: string;
    createdAt?: string;
  };
  companyId: {
    _id: string;
    companyName: string;
    industry?: string;
    logoUrl?: string;
  } | string;
  companyAdminId?: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: string;
  resolvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RegisteredCompany {
  _id: string;
  companyName: string;
  industry?: string;
  logoUrl?: string;
  headquarters?: string;
}

export const fetchMyCompany = async (): Promise<Company> => {
  const { data } = await axiosInstance.get<{ success: boolean; data: Company }>('/companies/me');
  return data.data;
};

export const updateMyCompany = async (
  payload: Partial<Company>
): Promise<Company> => {
  const { data } = await axiosInstance.put<{ success: boolean; message: string; data: Company }>(
    '/companies/me',
    payload
  );
  return data.data;
};

export const fetchCompanyById = async (id: string): Promise<Company> => {
  const { data } = await axiosInstance.get<{ success: boolean; data: Company }>(`/companies/${id}`);
  return data.data;
};

export const fetchRecruiterRequests = async (): Promise<RecruiterRequestItem[]> => {
  const { data } = await axiosInstance.get<{ success: boolean; data: RecruiterRequestItem[] }>(
    '/companies/recruiter-requests'
  );
  return data.data;
};

export const updateRecruiterRequestStatus = async (
  requestId: string,
  status: 'approved' | 'rejected'
): Promise<RecruiterRequestItem> => {
  const { data } = await axiosInstance.put<{
    success: boolean;
    message: string;
    data: RecruiterRequestItem;
  }>(`/companies/recruiter-requests/${requestId}`, { status });
  return data.data;
};

export const fetchRegisteredCompanies = async (): Promise<RegisteredCompany[]> => {
  const { data } = await axiosInstance.get<{ success: boolean; data: RegisteredCompany[] }>(
    '/companies/registered-companies'
  );
  return data.data;
};

// Backwards-compatible aliases
export const fetchMyCompanyProfile = fetchMyCompany;
export const updateMyCompanyProfile = updateMyCompany;
export const fetchCompanyProfileById = fetchCompanyById;

