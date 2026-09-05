import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import NotificationBell from './NotificationBell';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface NavbarProps {
  breadcrumbs?: BreadcrumbItem[];
  roleBadge?: string;
  children?: React.ReactNode;
  showProfile?: boolean;
  showSignOut?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  breadcrumbs = [],
  roleBadge,
  children,
  showProfile = true,
  showSignOut = true,
}) => {
  const { user, logout } = useAuth();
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

  return (
    <nav
      className="sticky top-0 z-40 flex items-center justify-between px-6 py-3.5"
      style={{
        background: 'rgba(3,7,18,0.85)',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
      }}
    >
      {/* Left: Brand Logo + Optional Role Badge + Breadcrumbs */}
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
        <Link
          to="/dashboard"
          className="flex items-center gap-2 hover:opacity-85 transition-opacity shrink-0"
        >
          <div className="w-7 h-7 shrink-0 logo-glow">
            <svg viewBox="0 0 40 40" fill="none">
              <circle cx="20" cy="20" r="18" stroke="url(#nav-logo-grad)" strokeWidth="2.5" />
              <path
                d="M13 20 L18 25 L27 15"
                stroke="url(#nav-logo-grad)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <defs>
                <linearGradient id="nav-logo-grad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#818cf8" />
                  <stop offset="1" stopColor="#a78bfa" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <span className="text-[1.15rem] font-bold tracking-tight brand-gradient-text">
            JobLens
          </span>
        </Link>

        {roleBadge && (
          <span
            className="text-[0.65rem] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0"
            style={{
              background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(167,139,250,0.2))',
              border: '1px solid rgba(99,102,241,0.3)',
              color: '#818cf8',
            }}
          >
            {roleBadge}
          </span>
        )}

        {breadcrumbs.map((crumb, idx) => (
          <React.Fragment key={idx}>
            <span className="text-slate-600 text-sm shrink-0">/</span>
            {crumb.href ? (
              <Link
                to={crumb.href}
                className="text-slate-400 hover:text-slate-200 text-xs sm:text-sm font-medium transition-colors shrink-0"
              >
                {crumb.label}
              </Link>
            ) : (
              <span className="text-slate-200 text-xs sm:text-sm font-semibold truncate max-w-[150px] sm:max-w-[280px]">
                {crumb.label}
              </span>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Right: Custom Children/Actions + Profile + Sign Out */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {children}

        {user && <NotificationBell />}

        {showProfile && (
          <Link
            to="/profile"
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-indigo-500/30 transition-all cursor-pointer group"
          >
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-[0.7rem] font-bold text-white tracking-wider shrink-0"
              style={{ background: 'linear-gradient(135deg, #6366f1, #a78bfa)' }}
            >
              {initials}
            </div>
            <span className="hidden sm:inline text-xs font-semibold text-slate-300 group-hover:text-white transition-colors">
              Profile
            </span>
          </Link>
        )}

        {showSignOut && (
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs text-slate-400 cursor-pointer transition-all duration-200 hover:text-slate-100 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-rose-500/40"
            title="Sign Out"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z"
                clipRule="evenodd"
              />
            </svg>
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

