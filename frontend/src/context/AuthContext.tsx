import {
  createContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import axios from 'axios';
import axiosInstance from '../api/axiosInstance';

// ─── Types ────────────────────────────────────────────────────────────────────
export type UserRole = 'user' | 'recruiter' | 'company_admin';

export interface CompanySummary {
  _id: string;
  companyName: string;
  industry?: string;
  logoUrl?: string;
}

export interface PendingRequestInfo {
  _id: string;
  status: 'pending' | 'approved' | 'rejected';
  company?: {
    _id: string;
    companyName: string;
    industry?: string;
    logoUrl?: string;
  } | null;
  requestedAt?: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  companyId?: string | null;
  company?: CompanySummary | null;
  pendingRequest?: PendingRequestInfo | null;
  createdAt: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isRecruiter: boolean;
  isCompanyAdmin: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (
    name: string,
    email: string,
    password: string,
    role?: UserRole,
    companyId?: string,
    companyName?: string
  ) => Promise<User>;
  updateAccount: (data: { name?: string; companyId?: string; companyName?: string }) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  logout: () => Promise<void>;
}

// ─── Context ──────────────────────────────────────────────────────────────────
export const AuthContext = createContext<AuthContextType | null>(null);

// ─── Provider ─────────────────────────────────────────────────────────────────
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // On mount, check if a valid session exists
  const checkAuth = useCallback(async () => {
    try {
      const { data } = await axiosInstance.get<{ success: boolean; user: User }>('/auth/me');
      setUser(data.user);
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void checkAuth();
  }, [checkAuth]);

  // ─── Actions ───────────────────────────────────────────────────────────────
  const login = async (email: string, password: string): Promise<User> => {
    const { data } = await axiosInstance.post<{ success: boolean; user: User }>('/auth/login', {
      email,
      password,
    });
    setUser(data.user);
    return data.user;
  };

  const register = async (
    name: string,
    email: string,
    password: string,
    role: UserRole = 'user',
    companyId?: string,
    companyName?: string
  ): Promise<User> => {
    const { data } = await axiosInstance.post<{ success: boolean; user: User }>('/auth/register', {
      name,
      email,
      password,
      role,
      companyId,
      companyName,
    });
    setUser(data.user);
    return data.user;
  };

  const updateAccount = async (accountData: { name?: string; companyId?: string; companyName?: string }): Promise<void> => {
    const { data } = await axiosInstance.put<{ success: boolean; user: User }>('/auth/account', accountData);
    setUser(data.user);
  };

  const changePassword = async (currentPassword: string, newPassword: string): Promise<void> => {
    await axiosInstance.put('/auth/change-password', {
      currentPassword,
      newPassword,
    });
  };

  const logout = async (): Promise<void> => {
    await axiosInstance.post('/auth/logout');
    setUser(null);
  };

  const extractMessage = (err: unknown): string => {
    if (axios.isAxiosError(err)) {
      const data = err.response?.data as { message?: string; errors?: { msg: string }[] } | undefined;
      return data?.message ?? data?.errors?.[0]?.msg ?? 'Something went wrong';
    }
    return 'Something went wrong';
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        isRecruiter: user?.role === 'recruiter',
        isCompanyAdmin: user?.role === 'company_admin',
        login: async (email, password) => {
          try {
            return await login(email, password);
          } catch (err) {
            throw new Error(extractMessage(err));
          }
        },
        register: async (name, email, password, role, companyId, companyName) => {
          try {
            return await register(name, email, password, role, companyId, companyName);
          } catch (err) {
            throw new Error(extractMessage(err));
          }
        },
        updateAccount: async (accountData) => {
          try {
            await updateAccount(accountData);
          } catch (err) {
            throw new Error(extractMessage(err));
          }
        },
        changePassword: async (currentPassword, newPassword) => {
          try {
            await changePassword(currentPassword, newPassword);
          } catch (err) {
            throw new Error(extractMessage(err));
          }
        },
        logout: async () => {
          try {
            await logout();
          } catch {
            setUser(null);
          }
        },
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
