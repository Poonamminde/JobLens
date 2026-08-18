import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import {
  fetchUserProfile,
  updateUserProfile,
  type UserProfile,
  type SocialLink,
} from '../api/userProfileApi';
import {
  fetchRegisteredCompanies,
  type RegisteredCompany,
} from '../api/companyApi';

const PLATFORM_OPTIONS = [
  { value: 'LinkedIn', label: 'LinkedIn', color: '#0a66c2', iconType: 'linkedin' },
  { value: 'Portfolio', label: 'Portfolio / Website', color: '#8b5cf6', iconType: 'globe' },
  { value: 'GitHub', label: 'GitHub', color: '#94a3b8', iconType: 'github' },
  { value: 'LeetCode', label: 'LeetCode', color: '#f59e0b', iconType: 'leetcode' },
  { value: 'Behance', label: 'Behance', color: '#0057ff', iconType: 'behance' },
  { value: 'Dribbble', label: 'Dribbble', color: '#ea4c89', iconType: 'dribbble' },
  { value: 'Medium', label: 'Medium / Blog', color: '#10b981', iconType: 'medium' },
  { value: 'Twitter / X', label: 'Twitter', color: '#38bdf8', iconType: 'twitter' },
  { value: 'Kaggle', label: 'Kaggle', color: '#06b6d4', iconType: 'kaggle' },
  { value: 'YouTube', label: 'YouTube', color: '#ef4444', iconType: 'youtube' },
  { value: 'Other', label: 'Other Platform', color: '#64748b', iconType: 'link' },
];

const NOTICE_PERIOD_OPTIONS = [
  'Immediate Joiner',
  '15 Days or less',
  '30 Days (1 Month)',
  '45 Days',
  '60 Days (2 Months)',
  '90 Days (3 Months)',
  'Currently Serving Notice Period',
];

const SUGGESTED_SKILLS = [
  'React',
  'Node.js',
  'TypeScript',
  'JavaScript',
  'Python',
  'Java',
  'SQL',
  'MongoDB',
  'AWS',
  'Docker',
  'Figma',
  'UI/UX Design',
  'Product Management',
  'Data Analysis',
];

function PlatformIcon({ platform }: { platform: string }) {
  switch (platform.toLowerCase()) {
    case 'naukri':
      return (
        <span className="w-5 h-5 rounded flex items-center justify-center font-black text-[11px] bg-blue-600 text-white shrink-0">
          N
        </span>
      );
    case 'linkedin':
      return (
        <svg className="w-5 h-5 text-blue-400 shrink-0" fill="currentColor" viewBox="0 0 24 24">
          <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
        </svg>
      );
    case 'github':
      return (
        <svg className="w-5 h-5 text-slate-300 shrink-0" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
        </svg>
      );
    case 'leetcode':
      return (
        <span className="w-5 h-5 rounded flex items-center justify-center font-bold text-[11px] bg-amber-500/20 text-amber-400 border border-amber-500/30 shrink-0">
          LC
        </span>
      );
    case 'behance':
      return (
        <span className="w-5 h-5 rounded flex items-center justify-center font-bold text-[11px] bg-blue-600/20 text-blue-400 border border-blue-500/30 shrink-0">
          Be
        </span>
      );
    case 'dribbble':
      return (
        <span className="w-5 h-5 rounded-full flex items-center justify-center font-bold text-[11px] bg-pink-500/20 text-pink-400 border border-pink-500/30 shrink-0">
          Dr
        </span>
      );
    case 'medium':
      return (
        <span className="w-5 h-5 rounded flex items-center justify-center font-bold text-[11px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shrink-0">
          M
        </span>
      );
    case 'twitter / x':
      return (
        <span className="w-5 h-5 rounded flex items-center justify-center font-bold text-[11px] bg-slate-800 text-sky-400 border border-slate-700 shrink-0">
          𝕏
        </span>
      );
    case 'youtube':
      return (
        <svg className="w-5 h-5 text-red-500 shrink-0" fill="currentColor" viewBox="0 0 24 24">
          <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z" />
        </svg>
      );
    default:
      return (
        <svg className="w-5 h-5 text-indigo-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
        </svg>
      );
  }
}

export default function ProfilePage() {
  const { user, updateAccount, changePassword, logout } = useAuth();
  const navigate = useNavigate();

  const isCompanyAdmin = user?.role === 'company_admin';
  const isRecruiter = user?.role === 'recruiter';
  const isOrgUser = isRecruiter || isCompanyAdmin;

  // Navigation tab
  const [activeTab, setActiveTab] = useState<'details' | 'security'>('details');

  // Recruiter & Admin fields
  const [recruiterName, setRecruiterName] = useState(user?.name || '');
  const [companyName, setCompanyName] = useState(user?.company?.companyName || '');
  const [registeredCompanies, setRegisteredCompanies] = useState<RegisteredCompany[]>([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>(
    user?.companyId || user?.pendingRequest?.company?._id || ''
  );

  // Candidate Profile fields (stored in separate Profile collection)
  const [candidateName, setCandidateName] = useState(user?.name || '');
  const [headline, setHeadline] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [bio, setBio] = useState('');
  const [yearsOfExperience, setYearsOfExperience] = useState<number | ''>(0);
  const [currentCompany, setCurrentCompany] = useState('');
  const [currentRole, setCurrentRole] = useState('');
  const [noticePeriod, setNoticePeriod] = useState('');
  const [expectedSalary, setExpectedSalary] = useState('');
  const [education, setEducation] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);

  // Password fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Status & loading
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Load candidate profile from separate UserProfile table on mount
  useEffect(() => {
    if (!isOrgUser) {
      setLoadingProfile(true);
      fetchUserProfile()
        .then((p: UserProfile) => {
          if (p) {
            setHeadline(p.headline || '');
            setPhone(p.phone || '');
            setLocation(p.location || '');
            setBio(p.bio || '');
            setYearsOfExperience(p.yearsOfExperience !== undefined ? p.yearsOfExperience : 0);
            setCurrentCompany(p.currentCompany || '');
            setCurrentRole(p.currentRole || '');
            setNoticePeriod(p.noticePeriod || '');
            setExpectedSalary(p.expectedSalary || '');
            setEducation(p.education || '');
            setSkills(Array.isArray(p.skills) ? p.skills : []);
            setSocialLinks(Array.isArray(p.socialLinks) ? p.socialLinks : []);
          }
        })
        .catch((err) => {
          console.error('Failed to load profile:', err);
        })
        .finally(() => {
          setLoadingProfile(false);
        });
    }
  }, [isRecruiter]);

  useEffect(() => {
    if (isRecruiter) {
      fetchRegisteredCompanies()
        .then((companies) => setRegisteredCompanies(companies || []))
        .catch((err) => console.error('Failed to load registered companies', err));
    }
  }, [isRecruiter]);

  useEffect(() => {
    if (user?.companyId) {
      setSelectedCompanyId(user.companyId);
    } else if (user?.pendingRequest?.company?._id) {
      setSelectedCompanyId(user.pendingRequest.company._id);
    }
    if (user?.company?.companyName) {
      setCompanyName(user.company.companyName);
    }
  }, [user]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    : 'Recently';

  // ─── Candidate Skill Management ─────────────────────────────────────────────
  const addSkill = (skillToAdd: string) => {
    const trimmed = skillToAdd.trim();
    if (!trimmed) return;
    if (!skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setSkills([...skills, trimmed]);
    }
    setSkillInput('');
  };

  const removeSkill = (skillToRemove: string) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  const handleSkillKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addSkill(skillInput);
    }
  };

  // ─── Dynamic Social Links Management ────────────────────────────────────────
  const addSocialLink = () => {
    // Default to Naukri or LinkedIn or next available
    const existingPlatforms = new Set(socialLinks.map((l) => l.platform));
    const nextOption = PLATFORM_OPTIONS.find((opt) => !existingPlatforms.has(opt.value)) || PLATFORM_OPTIONS[0];
    setSocialLinks([...socialLinks, { platform: nextOption.value, url: '' }]);
  };

  const updateSocialLink = (index: number, field: 'platform' | 'url', value: string) => {
    setSocialLinks((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const removeSocialLink = (index: number) => {
    setSocialLinks((prev) => prev.filter((_, i) => i !== index));
  };

  // ─── Recruiter & Admin Account Submit ──────────────────────────────────────
  const handleRecruiterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    setSavingProfile(true);

    try {
      if (isRecruiter) {
        await updateAccount({
          name: recruiterName,
          companyId: selectedCompanyId || undefined,
        });
        setStatusMessage({
          text: 'Recruiter account updated! If you selected a company, an approval request has been submitted to the admin.',
          type: 'success',
        });
      } else {
        await updateAccount({
          name: recruiterName,
          companyName: companyName.trim(),
        });
        setStatusMessage({ text: 'Company Admin account updated successfully!', type: 'success' });
      }
    } catch (err) {
      setStatusMessage({
        text: err instanceof Error ? err.message : 'Failed to update account',
        type: 'error',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  // ─── Candidate Profile Submit (Separate Table) ───────────────────────────────
  const handleCandidateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    setSavingProfile(true);

    try {
      // 1. Update Candidate Profile in separate UserProfile table
      await updateUserProfile({
        name: candidateName,
        headline,
        phone,
        location,
        bio,
        yearsOfExperience: Number(yearsOfExperience) || 0,
        currentCompany,
        currentRole,
        noticePeriod,
        expectedSalary,
        education,
        skills,
        socialLinks: socialLinks.filter((l) => l.url.trim().length > 0),
      });

      // 2. Also keep user name in sync
      if (candidateName !== user?.name) {
        await updateAccount({ name: candidateName });
      }

      setStatusMessage({ text: 'Candidate profile saved successfully!', type: 'success' });
    } catch (err) {
      setStatusMessage({
        text: err instanceof Error ? err.message : 'Failed to save profile',
        type: 'error',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  // ─── Password Change Submit ────────────────────────────────────────────────
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    if (newPassword.length < 6) {
      setStatusMessage({ text: 'New password must be at least 6 characters', type: 'error' });
      return;
    }

    if (newPassword !== confirmPassword) {
      setStatusMessage({ text: 'New passwords do not match', type: 'error' });
      return;
    }

    setSavingPassword(true);
    try {
      await changePassword(currentPassword, newPassword);
      setStatusMessage({ text: 'Password changed successfully!', type: 'success' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setStatusMessage({
        text: err instanceof Error ? err.message : 'Failed to change password',
        type: 'error',
      });
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div
      className="min-h-screen relative overflow-x-hidden text-slate-100"
      style={{
        background:
          'radial-gradient(ellipse 80% 40% at 50% -20%, rgba(99,102,241,0.14) 0%, transparent 60%), #030712',
      }}
    >
      {/* Background Glows */}
      <div
        className="absolute w-[500px] h-[500px] rounded-full pointer-events-none blur-[90px] animate-orb-1 opacity-20"
        style={{
          background: 'radial-gradient(circle, rgba(129,140,248,0.25), transparent 70%)',
          top: '-100px',
          left: '-80px',
        }}
      />
      <div
        className="absolute w-[450px] h-[450px] rounded-full pointer-events-none blur-[90px] animate-orb-2 opacity-15"
        style={{
          background: 'radial-gradient(circle, rgba(168,85,247,0.2), transparent 70%)',
          bottom: '10%',
          right: '-80px',
        }}
      />

      {/* Top Navbar */}
      <nav
        className="sticky top-0 z-50 flex items-center justify-between px-6 py-4"
        style={{
          background: 'rgba(3,7,18,0.85)',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
        }}
      >
        <div className="flex items-center gap-3">
          <Link to="/dashboard" className="flex items-center gap-2.5 group">
            <div className="w-7 h-7 shrink-0 logo-glow">
              <svg viewBox="0 0 40 40" fill="none">
                <circle cx="20" cy="20" r="18" stroke="url(#pg)" strokeWidth="2.5" />
                <path d="M13 20 L18 25 L27 15" stroke="url(#pg)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                <defs>
                  <linearGradient id="pg" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                    <stop stopColor={isRecruiter ? '#a855f7' : '#818cf8'} />
                    <stop offset="1" stopColor={isRecruiter ? '#6366f1' : '#38bdf8'} />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <span className="text-[1.15rem] font-bold tracking-tight brand-gradient-text">JobLens</span>
          </Link>

          <span
            className="text-[0.68rem] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full"
            style={{
              background: isCompanyAdmin
                ? 'linear-gradient(135deg, rgba(16,185,129,0.25), rgba(20,184,166,0.25))'
                : isRecruiter
                ? 'linear-gradient(135deg, rgba(168,85,247,0.25), rgba(99,102,241,0.25))'
                : 'linear-gradient(135deg, rgba(56,189,248,0.2), rgba(129,140,248,0.2))',
              border: isCompanyAdmin
                ? '1px solid rgba(16,185,129,0.4)'
                : isRecruiter
                ? '1px solid rgba(168,85,247,0.4)'
                : '1px solid rgba(129,140,248,0.3)',
              color: isCompanyAdmin ? '#34d399' : isRecruiter ? '#c084fc' : '#38bdf8',
            }}
          >
            {isCompanyAdmin ? 'Company Admin' : isRecruiter ? 'Recruiter Account' : 'Candidate Profile'}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/dashboard"
            id="back-to-dashboard-btn"
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] transition-all"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Dashboard
          </Link>
          <button
            onClick={handleLogout}
            id="profile-logout-btn"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-400 hover:text-red-400 bg-white/[0.03] hover:bg-red-500/10 border border-white/[0.06] hover:border-red-500/30 transition-all cursor-pointer"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Sign Out
          </button>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Profile Card Header */}
        <div
          className="rounded-3xl p-6 sm:p-8 mb-6 relative overflow-hidden"
          style={{
            background: 'rgba(15,23,42,0.65)',
            border: '1px solid rgba(255,255,255,0.08)',
            backdropFilter: 'blur(20px)',
          }}
        >
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
            {/* Avatar Circle */}
            <div
              className="w-20 h-20 rounded-2xl flex items-center justify-center font-bold text-2xl shadow-xl shrink-0"
              style={{
                background: isCompanyAdmin
                  ? 'linear-gradient(135deg, #10b981, #14b8a6)'
                  : isRecruiter
                  ? 'linear-gradient(135deg, #a855f7, #6366f1)'
                  : 'linear-gradient(135deg, #6366f1, #38bdf8)',
                boxShadow: isCompanyAdmin
                  ? '0 8px 24px rgba(16,185,129,0.3)'
                  : isRecruiter
                  ? '0 8px 24px rgba(168,85,247,0.3)'
                  : '0 8px 24px rgba(99,102,241,0.3)',
              }}
            >
              {initials}
            </div>

            <div className="flex-1 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 mb-1.5">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                  {user?.name}
                </h1>
                <span
                  className="text-xs px-2.5 py-0.5 rounded-full font-semibold uppercase tracking-wider"
                  style={{
                    background: isRecruiter ? 'rgba(168,85,247,0.2)' : 'rgba(56,189,248,0.15)',
                    color: isRecruiter ? '#c084fc' : '#38bdf8',
                    border: isRecruiter ? '1px solid rgba(168,85,247,0.3)' : '1px solid rgba(56,189,248,0.25)',
                  }}
                >
                  {isRecruiter ? 'Recruiter' : 'Job Seeker'}
                </span>
              </div>

              {!isRecruiter && headline ? (
                <p className="text-sm font-medium text-indigo-300/90 mb-2">
                  {headline}
                </p>
              ) : null}

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1 text-xs text-slate-400">
                <span className="flex items-center gap-1.5">
                  <svg className="w-3.5 h-3.5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  {user?.email}
                </span>

                {isRecruiter && user?.company?.companyName && (
                  <span className="flex items-center gap-1.5 text-purple-300">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                    {user.company.companyName}
                  </span>
                )}

                {!isRecruiter && location && (
                  <span className="flex items-center gap-1.5">
                    <svg className="w-3.5 h-3.5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    {location}
                  </span>
                )}

                <span className="text-slate-500">Member since {memberSince}</span>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex gap-2 mt-6 border-t border-white/[0.08] pt-4">
            <button
              onClick={() => setActiveTab('details')}
              id="tab-details-btn"
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'details'
                  ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              {isRecruiter ? 'Account Information' : 'Naukri Profile Details'}
            </button>
            <button
              onClick={() => setActiveTab('security')}
              id="tab-security-btn"
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'security'
                  ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              Password & Security
            </button>
          </div>
        </div>

        {/* Global Feedback Alert */}
        {statusMessage && (
          <div
            id="profile-status-alert"
            className={`mb-6 p-4 rounded-2xl flex items-center gap-3 text-sm border animate-card-in ${
              statusMessage.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-red-500/10 border-red-500/30 text-red-300'
            }`}
          >
            {statusMessage.type === 'success' ? (
              <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}

        {/* Tab 1: Profile / Account Details */}
        {activeTab === 'details' && (
          <div>
            {isOrgUser ? (
              /* ─── RECRUITER & COMPANY ADMIN FORM: Clean account information ─── */
              <div
                className="rounded-3xl p-6 sm:p-8"
                style={{
                  background: 'rgba(15,23,42,0.65)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  backdropFilter: 'blur(20px)',
                }}
              >
                {/* Dedicated Company Profile shortcut for Company Admin */}
                {isCompanyAdmin && (
                  <div className="mb-6 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                        <svg className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a1 1 0 110 2h-3a1 1 0 01-1-1v-2a1 1 0 00-1-1H9a1 1 0 00-1 1v2a1 1 0 01-1 1H4a1 1 0 110-2V4zm3 1h2v2H7V5zm2 4H7v2h2V9zm2-4h2v2h-2V5zm2 4h-2v2h2V9z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-xs font-bold text-emerald-300">
                          Official Company Profile
                        </h3>
                        <p className="text-[0.72rem] text-slate-400 mt-0.5">
                          Manage your company brand, bio, logo, perks, locations, and social links.
                        </p>
                      </div>
                    </div>
                    <Link
                      to="/company-profile"
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-all shadow-md shadow-emerald-600/20 text-center shrink-0"
                    >
                      Manage Company Profile →
                    </Link>
                  </div>
                )}

                <div className="mb-6">
                  <h2 className="text-lg font-bold text-white mb-1">
                    {isCompanyAdmin ? 'Company Admin Account' : 'Recruiter Profile & Company'}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {isCompanyAdmin
                      ? 'Manage your administrator identity and company name.'
                      : 'Manage your recruiter identity and company details. Candidate job-seeker profile tables are not applied to recruiter accounts.'}
                  </p>
                </div>

                <form onSubmit={handleRecruiterSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={recruiterName}
                        onChange={(e) => setRecruiterName(e.target.value)}
                        required
                        id="recruiter-name-input"
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 focus:border-emerald-500 focus:outline-none text-sm text-white placeholder-slate-500"
                        placeholder="e.g. Sarah Jenkins"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-semibold text-slate-300">
                          {isRecruiter ? 'Associated Company' : 'Company Name'}
                        </label>
                        {isRecruiter && (
                          <span
                            className={`text-[0.65rem] font-bold px-2 py-0.5 rounded-full ${
                              user?.companyId
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                : user?.pendingRequest?.status === 'rejected'
                                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                                : user?.pendingRequest?.status === 'pending'
                                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                                : 'bg-slate-500/20 text-slate-400 border border-slate-500/40'
                            }`}
                          >
                            {user?.companyId
                              ? '✓ Approved'
                              : user?.pendingRequest?.status === 'rejected'
                              ? '✕ Rejected'
                              : user?.pendingRequest?.status === 'pending'
                              ? '⏳ Pending Approval'
                              : 'No Company'}
                          </span>
                        )}
                      </div>

                      {isRecruiter ? (
                        <>
                          <div className="relative">
                            <select
                              id="recruiter-company-select"
                              value={selectedCompanyId}
                              onChange={(e) => setSelectedCompanyId(e.target.value)}
                              className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 focus:border-purple-500 focus:outline-none text-sm text-white appearance-none cursor-pointer pr-10"
                            >
                              <option value="" className="bg-slate-900 text-slate-400">
                                {registeredCompanies.length === 0
                                  ? 'No companies available'
                                  : '-- Select a company to join --'}
                              </option>
                              {registeredCompanies.map((c) => (
                                <option key={c._id} value={c._id} className="bg-slate-900 text-white">
                                  {c.companyName} {c.industry ? `(${c.industry})` : ''}
                                </option>
                              ))}
                            </select>
                            <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-xs">
                              ▼
                            </span>
                          </div>
                          {user?.company && (
                            <p className="text-[0.72rem] text-slate-400 mt-1.5">
                              Approved company: <strong className="text-emerald-300">{user.company.companyName}</strong>
                            </p>
                          )}
                          <p className="text-[0.7rem] text-slate-400 mt-1">
                            Selecting another company sends an approval request to that company's admin.
                          </p>
                        </>
                      ) : (
                        <input
                          type="text"
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          id="recruiter-company-input"
                          className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 focus:border-emerald-500 focus:outline-none text-sm text-white placeholder-slate-500"
                          placeholder="e.g. Acme Technologies Inc."
                        />
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Email Address <span className="text-slate-500 font-normal">(Read-only)</span>
                    </label>
                    <input
                      type="email"
                      value={user?.email || ''}
                      disabled
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-900/40 border border-slate-800 text-sm text-slate-400 cursor-not-allowed"
                    />
                  </div>

                  <div className="flex justify-end pt-4 border-t border-white/[0.08]">
                    <button
                      type="submit"
                      disabled={savingProfile}
                      id="save-recruiter-btn"
                      className={`px-6 py-2.5 rounded-xl font-semibold text-xs text-white transition-all shadow-lg disabled:opacity-50 cursor-pointer ${
                        isCompanyAdmin
                          ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/20'
                          : 'bg-purple-600 hover:bg-purple-500 shadow-purple-600/20'
                      }`}
                    >
                      {savingProfile
                        ? 'Saving Changes...'
                        : isCompanyAdmin
                        ? 'Save Admin Account'
                        : 'Save Recruiter Settings'}
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              /* ─── CANDIDATE FORM: Comprehensive Naukri-Style Profile ─── */
              <div className="space-y-6">
                {loadingProfile && (
                  <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                    Loading your profile details from database...
                  </div>
                )}

                <form onSubmit={handleCandidateSubmit} className="space-y-6">
                  {/* Section 1: Basic & Contact */}
                  <div
                    className="rounded-3xl p-6 sm:p-8"
                    style={{
                      background: 'rgba(15,23,42,0.65)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      backdropFilter: 'blur(20px)',
                    }}
                  >
                    <h2 className="text-base font-bold text-white mb-1 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-indigo-400" />
                      Basic & Contact Information
                    </h2>
                    <p className="text-xs text-slate-400 mb-5">
                      Personal details displayed to recruiters searching candidate profiles.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                          Full Name
                        </label>
                        <input
                          type="text"
                          value={candidateName}
                          onChange={(e) => setCandidateName(e.target.value)}
                          required
                          id="candidate-name-input"
                          className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 focus:border-indigo-500 focus:outline-none text-sm text-white placeholder-slate-500"
                          placeholder="e.g. Rahul Sharma"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                          Email Address <span className="text-slate-500 font-normal">(Account Login)</span>
                        </label>
                        <input
                          type="email"
                          value={user?.email || ''}
                          disabled
                          className="w-full px-4 py-2.5 rounded-xl bg-slate-900/40 border border-slate-800 text-sm text-slate-400 cursor-not-allowed"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                          Mobile / Phone Number
                        </label>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          id="candidate-phone-input"
                          className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 focus:border-indigo-500 focus:outline-none text-sm text-white placeholder-slate-500"
                          placeholder="+91 98765 43210"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                          Current Location / City
                        </label>
                        <input
                          type="text"
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                          id="candidate-location-input"
                          className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 focus:border-indigo-500 focus:outline-none text-sm text-white placeholder-slate-500"
                          placeholder="e.g. Bengaluru, Karnataka or Remote"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section 2: Resume Headline & Summary (Naukri Style) */}
                  <div
                    className="rounded-3xl p-6 sm:p-8"
                    style={{
                      background: 'rgba(15,23,42,0.65)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      backdropFilter: 'blur(20px)',
                    }}
                  >
                    <h2 className="text-base font-bold text-white mb-1 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-sky-400" />
                      Resume Headline & Profile Summary
                    </h2>
                    <p className="text-xs text-slate-400 mb-5">
                      Like Naukri, this one-line headline is the first thing hiring managers read.
                    </p>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                          Profile Headline <span className="text-slate-500 font-normal">(Max 150 chars)</span>
                        </label>
                        <input
                          type="text"
                          value={headline}
                          maxLength={150}
                          onChange={(e) => setHeadline(e.target.value)}
                          id="candidate-headline-input"
                          className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 focus:border-indigo-500 focus:outline-none text-sm text-white placeholder-slate-500"
                          placeholder="e.g. Senior Frontend Developer | React, TypeScript & Next.js | 4+ Years Experience"
                        />
                        <div className="text-right text-[11px] text-slate-500 mt-1">
                          {headline.length}/150
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                          Professional Summary / Bio
                        </label>
                        <textarea
                          rows={4}
                          value={bio}
                          maxLength={2000}
                          onChange={(e) => setBio(e.target.value)}
                          id="candidate-bio-input"
                          className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 focus:border-indigo-500 focus:outline-none text-sm text-white placeholder-slate-500 resize-none"
                          placeholder="Briefly describe your career background, key domain expertise, notable achievements, and what roles you are actively seeking..."
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section 3: Career & Employment Details (Naukri style) */}
                  <div
                    className="rounded-3xl p-6 sm:p-8"
                    style={{
                      background: 'rgba(15,23,42,0.65)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      backdropFilter: 'blur(20px)',
                    }}
                  >
                    <h2 className="text-base font-bold text-white mb-1 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                      Employment & Career Details
                    </h2>
                    <p className="text-xs text-slate-400 mb-5">
                      Notice period, experience, and current compensation parameters expected on job portals.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                          Current / Most Recent Role
                        </label>
                        <input
                          type="text"
                          value={currentRole}
                          onChange={(e) => setCurrentRole(e.target.value)}
                          id="candidate-current-role-input"
                          className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 focus:border-indigo-500 focus:outline-none text-sm text-white placeholder-slate-500"
                          placeholder="e.g. Software Development Engineer II"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                          Current Company / Organization
                        </label>
                        <input
                          type="text"
                          value={currentCompany}
                          onChange={(e) => setCurrentCompany(e.target.value)}
                          id="candidate-current-company-input"
                          className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 focus:border-indigo-500 focus:outline-none text-sm text-white placeholder-slate-500"
                          placeholder="e.g. Tata Consultancy Services / Freelance"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                          Total Experience (Years)
                        </label>
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          max="50"
                          value={yearsOfExperience}
                          onChange={(e) =>
                            setYearsOfExperience(e.target.value === '' ? '' : parseFloat(e.target.value))
                          }
                          id="candidate-experience-input"
                          className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 focus:border-indigo-500 focus:outline-none text-sm text-white placeholder-slate-500"
                          placeholder="e.g. 3.5"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                          Notice Period
                        </label>
                        <select
                          value={noticePeriod}
                          onChange={(e) => setNoticePeriod(e.target.value)}
                          id="candidate-notice-period-select"
                          className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 focus:border-indigo-500 focus:outline-none text-sm text-white"
                        >
                          <option value="">Select notice period</option>
                          {NOTICE_PERIOD_OPTIONS.map((opt) => (
                            <option key={opt} value={opt} className="bg-slate-900 text-white">
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                          Expected Salary / CTC
                        </label>
                        <input
                          type="text"
                          value={expectedSalary}
                          onChange={(e) => setExpectedSalary(e.target.value)}
                          id="candidate-expected-salary-input"
                          className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 focus:border-indigo-500 focus:outline-none text-sm text-white placeholder-slate-500"
                          placeholder="e.g. ₹12,00,000 / 12 LPA or $90,000/yr"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                          Highest Education Qualification
                        </label>
                        <input
                          type="text"
                          value={education}
                          onChange={(e) => setEducation(e.target.value)}
                          id="candidate-education-input"
                          className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 focus:border-indigo-500 focus:outline-none text-sm text-white placeholder-slate-500"
                          placeholder="e.g. B.Tech in Computer Science, 2022"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section 4: Key Skills (Interactive Naukri Tag Chips) */}
                  <div
                    className="rounded-3xl p-6 sm:p-8"
                    style={{
                      background: 'rgba(15,23,42,0.65)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      backdropFilter: 'blur(20px)',
                    }}
                  >
                    <h2 className="text-base font-bold text-white mb-1 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-violet-400" />
                      Key Skills
                    </h2>
                    <p className="text-xs text-slate-400 mb-4">
                      Add relevant tools, technologies, and skills. Press Enter or comma to add.
                    </p>

                    {/* Skill Input */}
                    <div className="flex gap-2 mb-4">
                      <input
                        type="text"
                        value={skillInput}
                        onChange={(e) => setSkillInput(e.target.value)}
                        onKeyDown={handleSkillKeyDown}
                        id="candidate-skill-input"
                        placeholder="Type a skill and press Enter (e.g. React, Figma, SEO)..."
                        className="flex-1 px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 focus:border-indigo-500 focus:outline-none text-sm text-white placeholder-slate-500"
                      />
                      <button
                        type="button"
                        onClick={() => addSkill(skillInput)}
                        id="add-skill-btn"
                        className="px-4 py-2.5 rounded-xl text-xs font-semibold text-indigo-300 bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 transition-all cursor-pointer"
                      >
                        + Add Skill
                      </button>
                    </div>

                    {/* Active Skill Chips */}
                    {skills.length > 0 ? (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {skills.map((skill) => (
                          <span
                            key={skill}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 group"
                          >
                            {skill}
                            <button
                              type="button"
                              onClick={() => removeSkill(skill)}
                              className="text-indigo-400/60 hover:text-red-400 transition-colors cursor-pointer"
                              title="Remove skill"
                            >
                              ✕
                            </button>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 italic mb-4">
                        No skills added yet. Add your core technical and professional skills above.
                      </p>
                    )}

                    {/* Suggestions */}
                    <div className="border-t border-white/[0.06] pt-3">
                      <span className="text-[11px] font-medium text-slate-400 block mb-2">
                        Quick Suggestions:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {SUGGESTED_SKILLS.filter(
                          (s) => !skills.some((sk) => sk.toLowerCase() === s.toLowerCase())
                        ).map((suggestion) => (
                          <button
                            key={suggestion}
                            type="button"
                            onClick={() => addSkill(suggestion)}
                            className="px-2.5 py-1 rounded-lg text-[11px] bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 border border-white/[0.06] hover:border-indigo-400/30 transition-all cursor-pointer"
                          >
                            + {suggestion}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Section 5: Dynamic Social & Professional Links */}
                  <div
                    className="rounded-3xl p-6 sm:p-8"
                    style={{
                      background: 'rgba(15,23,42,0.65)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      backdropFilter: 'blur(20px)',
                    }}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                      <div>
                        <h2 className="text-base font-bold text-white mb-1 flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-blue-400" />
                          Social & Professional Profiles
                        </h2>
                        <p className="text-xs text-slate-400">
                          Add links to your public profiles across any platform: Naukri, LinkedIn, Behance, GitHub, Dribbble, Medium, or Portfolio.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={addSocialLink}
                        id="add-platform-link-btn"
                        className="px-3.5 py-2 rounded-xl text-xs font-semibold text-sky-300 bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 transition-all shrink-0 cursor-pointer flex items-center gap-1.5"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                        </svg>
                        Add Platform Link
                      </button>
                    </div>

                    {socialLinks.length === 0 ? (
                      <div className="p-6 rounded-2xl border border-dashed border-slate-700/80 text-center bg-slate-900/30">
                        <p className="text-xs text-slate-400 mb-2">
                          No links added. Showcase your work by connecting Naukri, LinkedIn, or your portfolio.
                        </p>
                        <button
                          type="button"
                          onClick={addSocialLink}
                          className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 cursor-pointer"
                        >
                          + Add your first link
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {socialLinks.map((link, idx) => (
                          <div
                            key={idx}
                            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-3 rounded-2xl bg-slate-900/60 border border-slate-800"
                          >
                            <div className="flex items-center gap-2 shrink-0 sm:w-48">
                              <PlatformIcon platform={link.platform} />
                              <select
                                value={link.platform}
                                onChange={(e) => updateSocialLink(idx, 'platform', e.target.value)}
                                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
                              >
                                {PLATFORM_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value} className="bg-slate-900 text-white">
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div className="flex-1">
                              <input
                                type="url"
                                value={link.url}
                                onChange={(e) => updateSocialLink(idx, 'url', e.target.value)}
                                placeholder={
                                  link.platform.toLowerCase() === 'naukri'
                                    ? 'https://www.naukri.com/code360/profile/...'
                                    : link.platform.toLowerCase() === 'linkedin'
                                    ? 'https://linkedin.com/in/username'
                                    : 'https://...'
                                }
                                className="w-full px-3 py-1.5 rounded-lg bg-slate-950/70 border border-slate-700/60 focus:border-indigo-500 focus:outline-none text-xs text-white placeholder-slate-500 font-mono"
                              />
                            </div>

                            <button
                              type="button"
                              onClick={() => removeSocialLink(idx)}
                              className="px-2.5 py-1.5 rounded-lg text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all cursor-pointer shrink-0 self-end sm:self-auto"
                              title="Delete Link"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Save Profile Button */}
                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={savingProfile}
                      id="save-candidate-profile-btn"
                      className="px-8 py-3 rounded-xl font-bold text-sm text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/30 disabled:opacity-50 cursor-pointer flex items-center gap-2"
                    >
                      {savingProfile ? (
                        <>
                          <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Saving Naukri Profile...
                        </>
                      ) : (
                        'Save Naukri Candidate Profile'
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Security & Change Password */}
        {activeTab === 'security' && (
          <div
            className="rounded-3xl p-6 sm:p-8"
            style={{
              background: 'rgba(15,23,42,0.65)',
              border: '1px solid rgba(255,255,255,0.08)',
              backdropFilter: 'blur(20px)',
            }}
          >
            <div className="mb-6">
              <h2 className="text-lg font-bold text-white mb-1">Change Account Password</h2>
              <p className="text-xs text-slate-400">
                Ensure your account is using a long, random password to stay secure.
              </p>
            </div>

            <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-lg">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Current Password
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  id="current-password-input"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 focus:border-indigo-500 focus:outline-none text-sm text-white"
                  placeholder="••••••••"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  New Password <span className="text-slate-500 font-normal">(Min 6 characters)</span>
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={6}
                  id="new-password-input"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 focus:border-indigo-500 focus:outline-none text-sm text-white"
                  placeholder="••••••••"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={6}
                  id="confirm-password-input"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 focus:border-indigo-500 focus:outline-none text-sm text-white"
                  placeholder="••••••••"
                />
              </div>

              <div className="pt-3">
                <button
                  type="submit"
                  disabled={savingPassword}
                  id="change-password-btn"
                  className="px-6 py-2.5 rounded-xl font-semibold text-xs text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/20 disabled:opacity-50 cursor-pointer"
                >
                  {savingPassword ? 'Updating Password...' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
