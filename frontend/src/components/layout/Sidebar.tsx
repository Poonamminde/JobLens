import React from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

interface SidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
}) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isRecruiter = user?.role === 'recruiter';
  const isCompanyAdmin = user?.role === 'company_admin';
  const isJobSeeker = user?.role === 'user' || (!isRecruiter && !isCompanyAdmin);

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : '?';

  const roleLabel = isCompanyAdmin
    ? 'Admin'
    : isRecruiter
    ? 'Recruiter'
    : 'Job Seeker';

  const roleColor = isCompanyAdmin
    ? 'text-teal-300 bg-teal-500/15 border-teal-500/30'
    : isRecruiter
    ? 'text-purple-300 bg-purple-500/15 border-purple-500/30'
    : 'text-indigo-300 bg-indigo-500/15 border-indigo-500/30';

  const jobPostsLabel = isCompanyAdmin
    ? 'Company Job Posts'
    : isRecruiter
    ? 'My Job Posts'
    : 'Explore Jobs';

  // Navigation Items Grouped by Category
  const navGroups = [
    {
      group: isJobSeeker ? 'Jobs' : 'Overview',
      items: [
        ...(!isJobSeeker
          ? [
              {
                name: 'Dashboard',
                href: '/dashboard',
                icon: (active: boolean) => (
                  <svg
                    className={`w-5 h-5 transition-colors ${
                      active ? 'text-indigo-400' : 'text-slate-400 group-hover:text-slate-200'
                    }`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <rect x="3" y="3" width="7" height="9" rx="1.5" />
                    <rect x="14" y="3" width="7" height="5" rx="1.5" />
                    <rect x="14" y="12" width="7" height="9" rx="1.5" />
                    <rect x="3" y="16" width="7" height="5" rx="1.5" />
                  </svg>
                ),
              },
            ]
          : []),
        {
          name: jobPostsLabel,
          href: '/jobs',
          ...(isJobSeeker
            ? {
                badge: 'Live',
                badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
              }
            : {}),
          icon: (active: boolean) => (
            <svg
              className={`w-5 h-5 transition-colors ${
                active ? 'text-indigo-400' : 'text-slate-400 group-hover:text-slate-200'
              }`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
            </svg>
          ),
        },
      ],
    },
    // Candidate Hub
    ...(isJobSeeker
      ? [
          {
            group: 'Career Suite',
            items: [
              {
                name: 'Job Tracker',
                href: '/tracker',
                badge: 'Tracker',
                badgeClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
                icon: (active: boolean) => (
                  <svg
                    className={`w-5 h-5 transition-colors ${
                      active ? 'text-indigo-400' : 'text-slate-400 group-hover:text-slate-200'
                    }`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 14l2 2 4-4" />
                  </svg>
                ),
              },
              {
                name: 'ATS Resume Scorer',
                href: '/ats',
                badge: 'AI',
                badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-500/30 font-bold',
                icon: (active: boolean) => (
                  <svg
                    className={`w-5 h-5 transition-colors ${
                      active ? 'text-indigo-400' : 'text-slate-400 group-hover:text-slate-200'
                    }`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                ),
              },
              {
                name: 'Resume Builder',
                href: '/resume-builder',
                icon: (active: boolean) => (
                  <svg
                    className={`w-5 h-5 transition-colors ${
                      active ? 'text-indigo-400' : 'text-slate-400 group-hover:text-slate-200'
                    }`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                    <polyline points="10 9 9 9 8 9" />
                  </svg>
                ),
              },
            ],
          },
        ]
      : []),
    // Recruiter Suite
    ...(isRecruiter || isCompanyAdmin
      ? [
          {
            group: 'Hiring Console',
            items: [
              {
                name: 'Candidate Applications',
                href: '/recruiter/applications',
                badge: 'Pipeline',
                badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
                icon: (active: boolean) => (
                  <svg
                    className={`w-5 h-5 transition-colors ${
                      active ? 'text-purple-400' : 'text-slate-400 group-hover:text-slate-200'
                    }`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                ),
              },
              ...(isCompanyAdmin
                ? [
                    {
                      name: 'Company Profile',
                      href: '/company-profile',
                      icon: (active: boolean) => (
                        <svg
                          className={`w-5 h-5 transition-colors ${
                            active ? 'text-teal-400' : 'text-slate-400 group-hover:text-slate-200'
                          }`}
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                      ),
                    },
                  ]
                : []),
            ],
          },
        ]
      : []),
    // Account
    {
      group: 'Settings',
      items: [
        {
          name: 'Account Profile',
          href: '/profile',
          icon: (active: boolean) => (
            <svg
              className={`w-5 h-5 transition-colors ${
                active ? 'text-indigo-400' : 'text-slate-400 group-hover:text-slate-200'
              }`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          ),
        },
      ],
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={onCloseMobile}
        />
      )}

      {/* Main Sidebar Element */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex flex-col border-r border-white/[0.08] bg-[#070b14]/95 backdrop-blur-2xl transition-all duration-300 ease-in-out ${
          isCollapsed ? 'w-20' : 'w-64'
        } ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
        style={{
          boxShadow: '10px 0 40px rgba(0,0,0,0.5)',
        }}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-white/[0.08] shrink-0">
          <Link
            to={isJobSeeker ? '/jobs' : '/dashboard'}
            onClick={onCloseMobile}
            className="flex items-center gap-3 overflow-hidden group"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 p-[1.5px] shrink-0 group-hover:scale-105 transition-transform shadow-md shadow-indigo-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <svg viewBox="0 0 40 40" className="w-4 h-4" fill="none">
                  <circle cx="20" cy="20" r="18" stroke="url(#side-g)" strokeWidth="3" />
                  <path d="M13 20 L18 25 L27 15" stroke="url(#side-g)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  <defs>
                    <linearGradient id="side-g" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#818cf8" />
                      <stop offset="1" stopColor="#c084fc" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            </div>

            {!isCollapsed && (
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-base tracking-tight text-white brand-gradient-text">
                    JobLens
                  </span>
                  <span className={`text-[0.62rem] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded-md border ${roleColor}`}>
                    {roleLabel}
                  </span>
                </div>
                <span className="text-[0.68rem] text-slate-500 truncate font-medium">
                  Career Intelligence Platform
                </span>
              </div>
            )}
          </Link>

          {/* Desktop Collapse Toggle */}
          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden lg:flex w-7 h-7 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-slate-400 hover:text-white items-center justify-center transition-all cursor-pointer border border-white/[0.06]"
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label="Toggle sidebar collapse"
          >
            <svg
              className={`w-3.5 h-3.5 transition-transform duration-300 ${
                isCollapsed ? 'rotate-180' : ''
              }`}
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
                clipRule="evenodd"
              />
            </svg>
          </button>

          {/* Mobile Close Button */}
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden w-7 h-7 rounded-lg bg-white/[0.04] text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
            aria-label="Close sidebar"
          >
            ✕
          </button>
        </div>

        {/* Navigation Links Area */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6 custom-scrollbar">
          {navGroups.map((group, gIdx) => (
            <div key={gIdx} className="space-y-1.5">
              {!isCollapsed && (
                <div className="px-3 text-[0.68rem] font-bold uppercase tracking-widest text-slate-400">
                  {group.group}
                </div>
              )}

              <div className="space-y-1">
                {group.items.map((item) => {
                  const isActive =
                    item.href === '/dashboard'
                      ? location.pathname === '/dashboard'
                      : location.pathname.startsWith(item.href);

                  return (
                    <NavLink
                      key={item.href}
                      to={item.href}
                      onClick={onCloseMobile}
                      className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                        isActive
                          ? 'bg-gradient-to-r from-indigo-500/15 via-purple-500/10 to-transparent text-white border border-indigo-500/30 shadow-sm shadow-indigo-500/10'
                          : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] border border-transparent'
                      } ${isCollapsed ? 'justify-center px-0' : ''}`}
                      title={isCollapsed ? item.name : undefined}
                    >
                      {/* Active Left Indicator Bar */}
                      {isActive && (
                        <span className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r-full bg-gradient-to-b from-indigo-400 to-purple-400 shadow-sm shadow-indigo-400/50" />
                      )}

                      <div className="shrink-0">{item.icon(isActive)}</div>

                      {!isCollapsed && (
                        <div className="flex items-center justify-between flex-1 min-w-0">
                          <span className="truncate">{item.name}</span>
                          {item.badge && (
                            <span
                              className={`text-[0.62rem] font-extrabold uppercase px-1.5 py-0.2 rounded-md border ${
                                item.badgeClass || 'bg-white/10 text-slate-300 border-white/20'
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </div>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* User Footer Profile & Sign Out */}
        <div className="p-3 border-t border-white/[0.08] bg-slate-950/60 shrink-0">
          <div
            className={`flex items-center gap-3 p-2 rounded-2xl bg-white/[0.02] border border-white/[0.06] ${
              isCollapsed ? 'justify-center p-1.5' : ''
            }`}
          >
            {/* Avatar */}
            <Link
              to="/profile"
              onClick={onCloseMobile}
              className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-xs font-bold text-white shrink-0 hover:scale-105 transition-transform shadow-sm"
              title="View Profile"
            >
              {initials}
            </Link>

            {!isCollapsed && (
              <div className="flex-1 min-w-0">
                <Link
                  to="/profile"
                  onClick={onCloseMobile}
                  className="block text-xs font-bold text-white hover:text-purple-300 truncate transition-colors"
                >
                  {user?.name || 'User Account'}
                </Link>
                <p className="text-[0.68rem] text-slate-400 truncate">
                  {user?.email || ''}
                </p>
              </div>
            )}

            {!isCollapsed && (
              <button
                type="button"
                onClick={handleLogout}
                className="w-7 h-7 rounded-lg bg-white/[0.04] hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 flex items-center justify-center transition-all cursor-pointer border border-white/[0.06] hover:border-rose-500/30 shrink-0"
                title="Sign Out"
                aria-label="Sign Out"
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
