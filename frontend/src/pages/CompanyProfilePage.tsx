import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import {
  fetchMyCompanyProfile,
  updateMyCompanyProfile,
  type CompanyProfile,
  type CompanySocialLink,
} from '../api/companyProfileApi';
import RecruiterRequestsManager from '../components/RecruiterRequestsManager';

const INDUSTRY_OPTIONS = [
  'Information Technology & Services',
  'Software & SaaS',
  'Financial Services & FinTech',
  'Healthcare & Life Sciences',
  'E-Commerce & Retail',
  'Education & EdTech',
  'Artificial Intelligence & ML',
  'Consulting & Professional Services',
  'Media, Gaming & Entertainment',
  'Manufacturing & Hardware',
  'Other',
];

const COMPANY_SIZE_OPTIONS = [
  '1-10 employees (Seed / Startup)',
  '11-50 employees (Early Stage)',
  '51-200 employees (Growth Stage)',
  '201-500 employees (Mid-Market)',
  '501-1,000 employees (Enterprise)',
  '1,000+ employees (Large Enterprise)',
];

const SUGGESTED_BENEFITS = [
  'Flexible / Remote Work',
  'Health, Dental & Vision Insurance',
  'Stock Options / Equity',
  'Competitive 401(k) / PF Matching',
  'Annual Learning & Conference Stipend',
  'Unlimited / Generous Paid Time Off',
  'Mental Wellness Support',
  'Gym & Fitness Allowance',
  'Home Office Setup Budget',
  'Parental & Family Leave',
];

const SOCIAL_PLATFORMS = ['LinkedIn', 'Twitter / X', 'GitHub', 'Website', 'Facebook', 'Instagram', 'YouTube', 'Other'];

export default function CompanyProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Loading & submit state
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [adminTab, setAdminTab] = useState<'profile' | 'recruiter_requests'>('profile');

  // Profile fields
  const [companyName, setCompanyName] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [website, setWebsite] = useState('');
  const [industry, setIndustry] = useState(INDUSTRY_OPTIONS[0]);
  const [companySize, setCompanySize] = useState(COMPANY_SIZE_OPTIONS[1]);
  const [headquarters, setHeadquarters] = useState('');
  const [foundedYear, setFoundedYear] = useState<number | ''>('');
  const [logoUrl, setLogoUrl] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  // Lists
  const [locations, setLocations] = useState<string[]>([]);
  const [newLocation, setNewLocation] = useState('');
  const [benefits, setBenefits] = useState<string[]>([]);
  const [newBenefit, setNewBenefit] = useState('');
  const [socialLinks, setSocialLinks] = useState<CompanySocialLink[]>([]);

  // Fetch company profile on load
  useEffect(() => {
    setLoading(true);
    fetchMyCompanyProfile()
      .then((profile: CompanyProfile) => {
        if (profile) {
          setCompanyName(profile.companyName || user?.company?.companyName || '');
          setTagline(profile.tagline || '');
          setDescription(profile.description || '');
          setWebsite(profile.website || '');
          setIndustry(profile.industry || INDUSTRY_OPTIONS[0]);
          setCompanySize(profile.companySize || COMPANY_SIZE_OPTIONS[1]);
          setHeadquarters(profile.headquarters || '');
          setFoundedYear(profile.foundedYear || '');
          setLogoUrl(profile.logoUrl || '');
          setCoverImageUrl(profile.coverImageUrl || '');
          setContactEmail(profile.contactEmail || user?.email || '');
          setContactPhone(profile.contactPhone || '');
          setLocations(profile.locations || []);
          setBenefits(profile.benefits || []);
          setSocialLinks(profile.socialLinks || []);
        }
      })
      .catch((err) => {
        console.error('Failed to load company profile:', err);
        setStatusMessage({ text: 'Failed to load company profile', type: 'error' });
      })
      .finally(() => setLoading(false));
  }, [user]);

  // Handle Location Tags
  const addLocation = () => {
    const val = newLocation.trim();
    if (val && !locations.includes(val)) {
      setLocations([...locations, val]);
      setNewLocation('');
    }
  };

  const removeLocation = (idx: number) => {
    setLocations(locations.filter((_, i) => i !== idx));
  };

  // Handle Benefit Tags
  const toggleBenefit = (item: string) => {
    if (benefits.includes(item)) {
      setBenefits(benefits.filter((b) => b !== item));
    } else {
      setBenefits([...benefits, item]);
    }
  };

  const addCustomBenefit = () => {
    const val = newBenefit.trim();
    if (val && !benefits.includes(val)) {
      setBenefits([...benefits, val]);
      setNewBenefit('');
    }
  };

  // Handle Social Links
  const addSocialLink = () => {
    setSocialLinks([...socialLinks, { platform: 'LinkedIn', url: '' }]);
  };

  const updateSocialLink = (idx: number, field: keyof CompanySocialLink, value: string) => {
    setSocialLinks((prev) => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], [field]: value };
      return copy;
    });
  };

  const removeSocialLink = (idx: number) => {
    setSocialLinks(socialLinks.filter((_, i) => i !== idx));
  };

  // Handle Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim()) {
      setStatusMessage({ text: 'Company name is required', type: 'error' });
      return;
    }

    setStatusMessage(null);
    setSaving(true);

    try {
      await updateMyCompanyProfile({
        companyName: companyName.trim(),
        tagline: tagline.trim(),
        description: description.trim(),
        website: website.trim(),
        industry,
        companySize,
        headquarters: headquarters.trim(),
        foundedYear: foundedYear !== '' ? Number(foundedYear) : undefined,
        logoUrl: logoUrl.trim(),
        coverImageUrl: coverImageUrl.trim(),
        contactEmail: contactEmail.trim(),
        contactPhone: contactPhone.trim(),
        locations,
        benefits,
        socialLinks: socialLinks.filter((s) => s.url.trim().length > 0),
      });

      setStatusMessage({ text: 'Company profile saved successfully! ✨', type: 'success' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setStatusMessage({
        text: err instanceof Error ? err.message : 'Failed to update company profile',
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 flex flex-col antialiased selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* ─── Top Navbar ──────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#030712]/80 backdrop-blur-md px-6 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/dashboard" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 p-[1.5px] transition-transform group-hover:scale-105">
              <div className="w-full h-full bg-[#030712] rounded-[10px] flex items-center justify-center">
                <svg className="w-4 h-4 text-emerald-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a1 1 0 110 2h-3a1 1 0 01-1-1v-2a1 1 0 00-1-1H9a1 1 0 00-1 1v2a1 1 0 01-1 1H4a1 1 0 110-2V4zm3 1h2v2H7V5zm2 4H7v2h2V9zm2-4h2v2h-2V5zm2 4h-2v2h2V9z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
            <span className="font-bold text-lg tracking-tight brand-gradient-text">JobLens</span>
          </Link>
          <span className="text-[0.68rem] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            Company Admin
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/dashboard"
            className="text-xs font-semibold text-slate-400 hover:text-slate-200 px-3 py-1.5 rounded-lg hover:bg-white/[0.04] transition-colors"
          >
            Dashboard
          </Link>
          <Link
            to="/profile"
            className="text-xs font-semibold text-slate-400 hover:text-slate-200 px-3 py-1.5 rounded-lg hover:bg-white/[0.04] transition-colors"
          >
            Account Settings
          </Link>
          <button
            onClick={handleLogout}
            className="text-xs font-semibold text-rose-400 hover:text-rose-300 px-3 py-1.5 rounded-lg hover:bg-rose-500/10 transition-colors cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </header>

      {/* ─── Hero / Header Banner ────────────────────────────────────────────── */}
      <div className="relative border-b border-white/[0.08] overflow-hidden bg-gradient-to-b from-emerald-950/20 via-[#030712] to-[#030712] px-6 pt-10 pb-8">
        <div className="max-w-5xl mx-auto">
          {/* Status Message */}
          {statusMessage && (
            <div
              className={`mb-6 p-4 rounded-2xl flex items-center gap-3 text-sm border animate-fadeIn ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              }`}
            >
              {statusMessage.type === 'success' ? (
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              {/* Logo / Initials Badge */}
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-emerald-600 via-teal-600 to-indigo-600 p-[2px] shadow-xl shadow-emerald-500/10 shrink-0">
                <div className="w-full h-full bg-[#0a0f1d] rounded-[14px] flex items-center justify-center overflow-hidden">
                  {logoUrl ? (
                    <img
                      src={logoUrl}
                      alt={companyName || 'Company Logo'}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    <span className="text-2xl font-extrabold text-emerald-400">
                      {(companyName || 'C').charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                    {companyName || 'Your Company Name'}
                  </h1>
                  {website && (
                    <a
                      href={website.startsWith('http') ? website : `https://${website}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 transition-colors"
                    >
                      <svg className="w-3 h-3" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M12.586 4.586a2 2 0 112.828 2.828l-3 3a2 2 0 01-2.828 0 1 1 0 00-1.414 1.414 4 4 0 005.656 0l3-3a4 4 0 00-5.656-5.656l-1.5 1.5a1 1 0 101.414 1.414l1.5-1.5zm-5 5a2 2 0 012.828 0 1 1 0 101.414-1.414 4 4 0 00-5.656 0l-3 3a4 4 0 105.656 5.656l1.5-1.5a1 1 0 10-1.414-1.414l-1.5 1.5a2 2 0 11-2.828-2.828l3-3z" clipRule="evenodd" />
                      </svg>
                      Visit Website
                    </a>
                  )}
                </div>
                <p className="text-sm text-slate-400 mt-1 max-w-xl">
                  {tagline || 'Add a compelling tagline to tell candidates what makes your company special.'}
                </p>
                <div className="flex items-center gap-3 mt-3 text-xs text-slate-400 flex-wrap">
                  {industry && <span className="flex items-center gap-1">🏢 {industry}</span>}
                  {headquarters && <span className="flex items-center gap-1">📍 {headquarters}</span>}
                  {companySize && <span className="flex items-center gap-1">👥 {companySize}</span>}
                </div>
              </div>
            </div>

            {adminTab === 'profile' && (
              <button
                onClick={handleSubmit}
                disabled={saving || loading}
                id="save-company-profile-top-btn"
                className="px-6 py-2.5 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 transition-all shadow-lg shadow-emerald-500/25 disabled:opacity-50 cursor-pointer self-start sm:self-auto shrink-0"
              >
                {saving ? 'Saving Profile...' : 'Save Profile Changes'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ─── Top Tabs ───────────────────────────────────────────────────────── */}
      <div className="border-b border-white/[0.08] bg-[#030712]/50">
        <div className="max-w-5xl mx-auto px-6 flex gap-2 pt-3">
          <button
            type="button"
            onClick={() => setAdminTab('profile')}
            className={`px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 border-b-2 ${
              adminTab === 'profile'
                ? 'border-emerald-500 text-emerald-300 bg-emerald-500/10'
                : 'border-transparent text-slate-400 hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a1 1 0 110 2h-3a1 1 0 01-1-1v-2a1 1 0 00-1-1H9a1 1 0 00-1 1v2a1 1 0 01-1 1H4a1 1 0 110-2V4zm3 1h2v2H7V5zm2 4H7v2h2V9zm2-4h2v2h-2V5zm2 4h-2v2h2V9z" clipRule="evenodd" />
            </svg>
            <span>Company Profile Details</span>
          </button>

          <button
            type="button"
            onClick={() => setAdminTab('recruiter_requests')}
            className={`px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 border-b-2 ${
              adminTab === 'recruiter_requests'
                ? 'border-purple-500 text-purple-300 bg-purple-500/10'
                : 'border-transparent text-slate-400 hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
              <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" />
            </svg>
            <span>Recruiter Approval Requests</span>
          </button>
        </div>
      </div>

      {/* ─── Main Content / Form ────────────────────────────────────────────── */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-8">
        {adminTab === 'recruiter_requests' ? (
          <RecruiterRequestsManager />
        ) : loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="w-10 h-10 rounded-full border-2 border-emerald-500/20 border-t-emerald-400 animate-spin" />
            <p className="text-xs text-slate-400 font-medium">Loading your company profile...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* 1. Basic Information */}
            <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.08] backdrop-blur-sm space-y-5">
              <div className="border-b border-white/[0.06] pb-3">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  Basic Information
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">Core company details and primary website.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Company Name <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    id="company-name-input"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 focus:border-emerald-500 focus:outline-none text-sm text-white placeholder-slate-500"
                    placeholder="e.g. Acme Technologies Inc."
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Tagline / One-liner
                  </label>
                  <input
                    type="text"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    id="company-tagline-input"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 focus:border-emerald-500 focus:outline-none text-sm text-white placeholder-slate-500"
                    placeholder="e.g. Modern AI Infrastructure for Global Enterprises"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Official Website URL
                  </label>
                  <input
                    type="url"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    id="company-website-input"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 focus:border-emerald-500 focus:outline-none text-sm text-white placeholder-slate-500"
                    placeholder="https://example.com"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Industry Sector
                  </label>
                  <select
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 focus:border-emerald-500 focus:outline-none text-sm text-white"
                  >
                    {INDUSTRY_OPTIONS.map((ind) => (
                      <option key={ind} value={ind} className="bg-slate-900 text-white">
                        {ind}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Company Size
                  </label>
                  <select
                    value={companySize}
                    onChange={(e) => setCompanySize(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 focus:border-emerald-500 focus:outline-none text-sm text-white"
                  >
                    {COMPANY_SIZE_OPTIONS.map((size) => (
                      <option key={size} value={size} className="bg-slate-900 text-white">
                        {size}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Founded Year
                  </label>
                  <input
                    type="number"
                    min="1800"
                    max={new Date().getFullYear()}
                    value={foundedYear}
                    onChange={(e) => setFoundedYear(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 focus:border-emerald-500 focus:outline-none text-sm text-white placeholder-slate-500"
                    placeholder="e.g. 2018"
                  />
                </div>
              </div>
            </div>

            {/* 2. Brand Media (Logo & Cover Image) */}
            <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.08] backdrop-blur-sm space-y-5">
              <div className="border-b border-white/[0.06] pb-3">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-teal-400" />
                  Brand Assets & Media
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Direct image links for company logo and cover banner.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Company Logo URL
                  </label>
                  <input
                    type="url"
                    value={logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                    id="company-logo-url-input"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 focus:border-emerald-500 focus:outline-none text-sm text-white placeholder-slate-500"
                    placeholder="https://example.com/logo.png"
                  />
                  <p className="text-[0.7rem] text-slate-500 mt-1">Recommended: Square format (200x200 or 512x512 PNG/SVG).</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Cover Banner Image URL
                  </label>
                  <input
                    type="url"
                    value={coverImageUrl}
                    onChange={(e) => setCoverImageUrl(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 focus:border-emerald-500 focus:outline-none text-sm text-white placeholder-slate-500"
                    placeholder="https://example.com/banner.jpg"
                  />
                  <p className="text-[0.7rem] text-slate-500 mt-1">Recommended: 1200x400 landscape banner.</p>
                </div>
              </div>
            </div>

            {/* 3. About Company / Story */}
            <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.08] backdrop-blur-sm space-y-4">
              <div className="border-b border-white/[0.06] pb-3 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-indigo-400" />
                    About Company & Culture
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Tell candidates what your team does, your vision, and mission.
                  </p>
                </div>
                <span className="text-xs text-slate-500">{description.length}/3000</span>
              </div>

              <textarea
                rows={5}
                maxLength={3000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                id="company-description-input"
                className="w-full px-4 py-3 rounded-xl bg-slate-900/80 border border-slate-700/60 focus:border-emerald-500 focus:outline-none text-sm text-white placeholder-slate-500 resize-none leading-relaxed"
                placeholder="Share your company overview, history, technologies, and culture to attract top talent..."
              />
            </div>

            {/* 4. Headquarters & Office Locations */}
            <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.08] backdrop-blur-sm space-y-5">
              <div className="border-b border-white/[0.06] pb-3">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-400" />
                  Locations & Contact
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">Primary headquarters and additional hubs or offices.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Headquarters
                  </label>
                  <input
                    type="text"
                    value={headquarters}
                    onChange={(e) => setHeadquarters(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 focus:border-emerald-500 focus:outline-none text-sm text-white placeholder-slate-500"
                    placeholder="e.g. San Francisco, CA or Bengaluru, India"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Public Contact Email
                  </label>
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 focus:border-emerald-500 focus:outline-none text-sm text-white placeholder-slate-500"
                    placeholder="careers@example.com"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Contact Phone
                  </label>
                  <input
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 focus:border-emerald-500 focus:outline-none text-sm text-white placeholder-slate-500"
                    placeholder="+1 (555) 000-0000"
                  />
                </div>
              </div>

              {/* Additional Office Locations */}
              <div className="pt-2">
                <label className="block text-xs font-semibold text-slate-300 mb-2">
                  Additional Office Locations
                </label>
                <div className="flex gap-2 mb-3">
                  <input
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addLocation();
                      }
                    }}
                    placeholder="e.g. London, UK or Remote"
                    className="flex-1 max-w-sm px-4 py-2 rounded-xl bg-slate-900/80 border border-slate-700/60 focus:border-emerald-500 focus:outline-none text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={addLocation}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-white/[0.08] hover:bg-white/[0.12] text-slate-200 transition-colors"
                  >
                    + Add Location
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {locations.map((loc, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs bg-slate-800 text-slate-200 border border-slate-700"
                    >
                      📍 {loc}
                      <button
                        type="button"
                        onClick={() => removeLocation(idx)}
                        className="text-slate-400 hover:text-rose-400 ml-1 font-bold"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  {locations.length === 0 && (
                    <span className="text-xs text-slate-500 italic">No additional offices added yet.</span>
                  )}
                </div>
              </div>
            </div>

            {/* 5. Company Benefits & Perks */}
            <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.08] backdrop-blur-sm space-y-4">
              <div className="border-b border-white/[0.06] pb-3">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  Perks & Benefits
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Highlight benefits that make working at your company rewarding. Click suggested perks or add custom ones.
                </p>
              </div>

              {/* Quick Suggestions */}
              <div>
                <p className="text-[0.72rem] uppercase font-bold text-slate-400 tracking-wider mb-2.5">
                  Suggested Benefits
                </p>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTED_BENEFITS.map((item) => {
                    const isSelected = benefits.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleBenefit(item)}
                        className={`text-xs px-3 py-1.5 rounded-xl border transition-all cursor-pointer font-medium ${
                          isSelected
                            ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                            : 'bg-white/[0.03] border-white/[0.08] text-slate-400 hover:text-slate-200 hover:bg-white/[0.06]'
                        }`}
                      >
                        {isSelected ? '✓ ' : '+ '}
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Benefit Input */}
              <div className="flex gap-2 pt-2">
                <input
                  type="text"
                  value={newBenefit}
                  onChange={(e) => setNewBenefit(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustomBenefit();
                    }
                  }}
                  placeholder="e.g. Annual Company Retreat in Bali"
                  className="flex-1 max-w-sm px-4 py-2 rounded-xl bg-slate-900/80 border border-slate-700/60 focus:border-emerald-500 focus:outline-none text-xs text-white"
                />
                <button
                  type="button"
                  onClick={addCustomBenefit}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-white/[0.08] hover:bg-white/[0.12] text-slate-200 transition-colors"
                >
                  + Add Custom Perk
                </button>
              </div>
            </div>

            {/* 6. Social Links */}
            <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.08] backdrop-blur-sm space-y-4">
              <div className="border-b border-white/[0.06] pb-3 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-purple-400" />
                    Social & Professional Links
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">LinkedIn, Twitter/X, GitHub, and careers presence.</p>
                </div>
                <button
                  type="button"
                  onClick={addSocialLink}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/30 transition-all cursor-pointer"
                >
                  + Add Link
                </button>
              </div>

              <div className="space-y-3">
                {socialLinks.map((link, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <select
                      value={link.platform}
                      onChange={(e) => updateSocialLink(idx, 'platform', e.target.value)}
                      className="w-36 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700/60 text-xs text-white focus:border-emerald-500 focus:outline-none"
                    >
                      {SOCIAL_PLATFORMS.map((plat) => (
                        <option key={plat} value={plat}>
                          {plat}
                        </option>
                      ))}
                    </select>

                    <input
                      type="url"
                      value={link.url}
                      onChange={(e) => updateSocialLink(idx, 'url', e.target.value)}
                      placeholder="https://..."
                      className="flex-1 px-4 py-2 rounded-xl bg-slate-900/80 border border-slate-700/60 focus:border-emerald-500 focus:outline-none text-xs text-white placeholder-slate-500"
                    />

                    <button
                      type="button"
                      onClick={() => removeSocialLink(idx)}
                      className="p-2 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                      title="Remove"
                    >
                      <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </div>
                ))}
                {socialLinks.length === 0 && (
                  <p className="text-xs text-slate-500 italic py-2">
                    No social profiles added yet. Click "+ Add Link" to connect your LinkedIn, Twitter, etc.
                  </p>
                )}
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-white/[0.08]">
              <Link
                to="/dashboard"
                className="text-xs font-semibold text-slate-400 hover:text-slate-200 transition-colors"
              >
                ← Back to Dashboard
              </Link>
              <button
                type="submit"
                disabled={saving}
                id="save-company-profile-bottom-btn"
                className="px-8 py-3 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 transition-all shadow-lg shadow-emerald-500/25 disabled:opacity-50 cursor-pointer"
              >
                {saving ? 'Saving Company Profile...' : 'Save All Changes'}
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}

