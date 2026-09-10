import React from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import NotificationBell from '../NotificationBell';

interface TopHeaderProps {
  onOpenMobile: () => void;
  breadcrumbs?: Array<{ label: string; href?: string }>;
}

export const TopHeader: React.FC<TopHeaderProps> = ({ onOpenMobile, breadcrumbs }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : '?';

  // Fallback title derived from pathname
  const getPageTitle = () => {
    const p = location.pathname;
    if (p === '/dashboard') return 'Dashboard';
    if (p.startsWith('/jobs')) {
      if (user?.role === 'company_admin') return 'Company Job Posts';
      if (user?.role === 'recruiter') return 'My Job Posts';
      return 'Explore Jobs';
    }
    if (p.startsWith('/tracker')) return 'Application Tracker';
    if (p.startsWith('/ats')) return 'ATS Resume Scorer';
    if (p.startsWith('/resume-builder')) return 'Resume Builder';
    if (p.startsWith('/recruiter/applications')) return 'Candidate Applications';
    if (p.startsWith('/company-profile')) return 'Company Profile';
    if (p.startsWith('/profile')) return 'Account Profile';
    return 'JobLens';
  };

  return (
    <header
      className="sticky top-0 z-30 h-16 px-4 sm:px-6 flex items-center justify-between border-b border-white/[0.08] shrink-0"
      style={{
        background: 'rgba(3, 7, 18, 0.85)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
      }}
    >
      {/* Left: Mobile Menu Toggle + Breadcrumbs / Title */}
      <div className="flex items-center gap-3 min-w-0">
        {/* Mobile Hamburger Button */}
        <button
          type="button"
          onClick={onOpenMobile}
          className="lg:hidden p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-slate-300 hover:text-white transition-all cursor-pointer flex items-center justify-center shrink-0"
          aria-label="Open navigation menu"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="12" x2="21" y2="12" strokeLinecap="round" />
            <line x1="3" y1="6" x2="21" y2="6" strokeLinecap="round" />
            <line x1="3" y1="18" x2="21" y2="18" strokeLinecap="round" />
          </svg>
        </button>

        {/* Dynamic Breadcrumbs or Section Title */}
        <div className="flex items-center gap-2 text-xs sm:text-sm truncate">
          {breadcrumbs && breadcrumbs.length > 0 ? (
            breadcrumbs.map((crumb, idx) => (
              <React.Fragment key={idx}>
                {idx > 0 && <span className="text-slate-600">/</span>}
                {crumb.href ? (
                  <Link
                    to={crumb.href}
                    className="text-slate-400 hover:text-white transition-colors font-medium truncate"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="font-bold text-white tracking-tight truncate">
                    {crumb.label}
                  </span>
                )}
              </React.Fragment>
            ))
          ) : (
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-sm sm:text-base text-white tracking-tight">
                {getPageTitle()}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Right Controls: Notification Bell, Profile, Sign Out */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <NotificationBell />

        <Link
          to="/profile"
          className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-indigo-500/30 transition-all cursor-pointer group"
          title="Profile & Settings"
        >
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-[0.68rem] font-bold text-white tracking-wider shrink-0 shadow-sm"
            style={{ background: 'linear-gradient(135deg, #6366f1, #a78bfa)' }}
          >
            {initials}
          </div>
          <span className="hidden md:inline text-xs font-semibold text-slate-300 group-hover:text-white transition-colors">
            {user?.name?.split(' ')[0] || 'Profile'}
          </span>
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/30 transition-all cursor-pointer"
          title="Sign Out"
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
            <path
              fillRule="evenodd"
              d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z"
              clipRule="evenodd"
            />
          </svg>
          <span className="hidden lg:inline">Sign Out</span>
        </button>
      </div>
    </header>
  );
};

export default TopHeader;
