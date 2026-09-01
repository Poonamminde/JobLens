import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import RecruiterRequestsManager from '../components/RecruiterRequestsManager';
import RecruiterJobManager from '../components/recruiter/jobpost/RecruiterJobManager';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isCompanyAdmin = user?.role === 'company_admin';
  const isRecruiter = user?.role === 'recruiter';

  const companyDisplayName = user?.company?.companyName || '';

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  // ─── Company Admin Dashboard ────────────────────────────────────────────────
  if (isCompanyAdmin) {
    return (
      <div
        className="min-h-screen relative text-slate-100"
        style={{
          background:
            'radial-gradient(ellipse 80% 40% at 50% -20%, rgba(16,185,129,0.14) 0%, transparent 60%), #030712',
        }}
      >
        {/* Background Orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
          <div
            className="absolute w-[500px] h-[500px] rounded-full blur-[80px] animate-orb-1 opacity-25"
            style={{
              background: 'radial-gradient(circle, rgba(16,185,129,0.25), transparent 70%)',
              top: '-120px',
              left: '-100px',
            }}
          />
          <div
            className="absolute w-[400px] h-[400px] rounded-full blur-[80px] animate-orb-2 opacity-20"
            style={{
              background: 'radial-gradient(circle, rgba(20,184,166,0.2), transparent 70%)',
              bottom: '-100px',
              right: '-80px',
            }}
          />
        </div>

        {/* Company Admin Navbar */}
        <nav
          className="sticky top-0 z-50 flex items-center justify-between px-6 py-4"
          style={{
            background: 'rgba(3,7,18,0.8)',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
          }}
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 shrink-0">
              <svg viewBox="0 0 40 40" fill="none">
                <circle cx="20" cy="20" r="18" stroke="url(#cag)" strokeWidth="2.5" />
                <path d="M13 20 L18 25 L27 15" stroke="url(#cag)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                <defs>
                  <linearGradient id="cag" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#10b981" />
                    <stop offset="1" stopColor="#14b8a6" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[1.15rem] font-bold tracking-tight brand-gradient-text">JobLens</span>
              <span
                className="text-[0.65rem] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full"
                style={{
                  background: 'linear-gradient(135deg, rgba(16,185,129,0.25), rgba(20,184,166,0.25))',
                  border: '1px solid rgba(16,185,129,0.4)',
                  color: '#34d399',
                }}
              >
                Company Admin {companyDisplayName ? `• ${companyDisplayName}` : ''}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/company-profile"
              id="company-admin-nav-btn"
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 hover:text-emerald-200 transition-all cursor-pointer group"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a1 1 0 110 2h-3a1 1 0 01-1-1v-2a1 1 0 00-1-1H9a1 1 0 00-1 1v2a1 1 0 01-1 1H4a1 1 0 110-2V4zm3 1h2v2H7V5zm2 4H7v2h2V9zm2-4h2v2h-2V5zm2 4h-2v2h2V9z" clipRule="evenodd" />
              </svg>
              <span className="text-xs font-semibold">Company Profile</span>
            </Link>

            <Link
              to="/profile"
              id="admin-account-profile-btn"
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-emerald-500/30 transition-all cursor-pointer group"
            >
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-[0.7rem] font-bold text-white tracking-wider shrink-0"
                style={{ background: 'linear-gradient(135deg, #10b981, #14b8a6)' }}
              >
                {initials}
              </div>
              <span className="text-xs font-semibold text-slate-300 group-hover:text-white transition-colors">
                Account
              </span>
            </Link>

            <button
              id="logout-btn"
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs text-slate-400 cursor-pointer transition-all duration-200 hover:text-slate-100 hover:border-red-400"
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clipRule="evenodd" />
              </svg>
              Sign Out
            </button>
          </div>
        </nav>

        
      </div>
    );
  }

  // ─── Company Admin Dashboard ────────────────────────────────────────────────
  if (isCompanyAdmin) {
    return (
      <div
        className="min-h-screen relative text-slate-100"
        style={{
          background:
            'radial-gradient(ellipse 80% 40% at 50% -20%, rgba(16,185,129,0.14) 0%, transparent 60%), #030712',
        }}
      >
        {/* Background Orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
          <div
            className="absolute w-[500px] h-[500px] rounded-full blur-[80px] animate-orb-1 opacity-25"
            style={{
              background: 'radial-gradient(circle, rgba(16,185,129,0.25), transparent 70%)',
              top: '-120px',
              left: '-100px',
            }}
          />
          <div
            className="absolute w-[400px] h-[400px] rounded-full blur-[80px] animate-orb-2 opacity-20"
            style={{
              background: 'radial-gradient(circle, rgba(20,184,166,0.2), transparent 70%)',
              bottom: '-100px',
              right: '-80px',
            }}
          />
        </div>

        {/* Company Admin Navbar */}
        <nav
          className="sticky top-0 z-50 flex items-center justify-between px-6 py-4"
          style={{
            background: 'rgba(3,7,18,0.8)',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
          }}
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 shrink-0">
              <svg viewBox="0 0 40 40" fill="none">
                <circle cx="20" cy="20" r="18" stroke="url(#cag)" strokeWidth="2.5" />
                <path d="M13 20 L18 25 L27 15" stroke="url(#cag)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                <defs>
                  <linearGradient id="cag" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#10b981" />
                    <stop offset="1" stopColor="#14b8a6" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[1.15rem] font-bold tracking-tight brand-gradient-text">JobLens</span>
              <span
                className="text-[0.65rem] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full"
                style={{
                  background: 'linear-gradient(135deg, rgba(16,185,129,0.25), rgba(20,184,166,0.25))',
                  border: '1px solid rgba(16,185,129,0.4)',
                  color: '#34d399',
                }}
              >
                Company Admin {companyDisplayName ? `• ${companyDisplayName}` : ''}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/company-profile"
              id="company-admin-nav-btn"
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 hover:text-emerald-200 transition-all cursor-pointer group"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a1 1 0 110 2h-3a1 1 0 01-1-1v-2a1 1 0 00-1-1H9a1 1 0 00-1 1v2a1 1 0 01-1 1H4a1 1 0 110-2V4zm3 1h2v2H7V5zm2 4H7v2h2V9zm2-4h2v2h-2V5zm2 4h-2v2h2V9z" clipRule="evenodd" />
              </svg>
              <span className="text-xs font-semibold">Company Profile</span>
            </Link>

            <Link
              to="/profile"
              id="admin-account-profile-btn"
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-emerald-500/30 transition-all cursor-pointer group"
            >
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-[0.7rem] font-bold text-white tracking-wider shrink-0"
                style={{ background: 'linear-gradient(135deg, #10b981, #14b8a6)' }}
              >
                {initials}
              </div>
              <span className="text-xs font-semibold text-slate-300 group-hover:text-white transition-colors">
                Account
              </span>
            </Link>

            <button
              id="logout-btn"
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs text-slate-400 cursor-pointer transition-all duration-200 hover:text-slate-100 hover:border-red-400"
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clipRule="evenodd" />
              </svg>
              Sign Out
            </button>
          </div>
        </nav>

        {/* Company Admin Main */}
        <main className="max-w-[900px] mx-auto px-6 py-16 relative z-10">
          <div className="mb-10 text-center">
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-100 mb-2">
              Welcome back,{' '}
              <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
                {user?.name ?? 'Company Admin'}
              </span> 👋
            </h1>
            <p className="text-sm text-slate-400">
              Company Administration Center {companyDisplayName ? `• ${companyDisplayName}` : ''}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Primary Action Card: Manage Company Profile */}
            <div
              className="rounded-3xl p-8 border border-emerald-500/30 flex flex-col justify-between group transition-all hover:border-emerald-500/50 hover:shadow-[0_10px_30px_rgba(16,185,129,0.1)]"
              style={{
                background: 'linear-gradient(145deg, rgba(16,185,129,0.08), rgba(13,17,23,0.85))',
                backdropFilter: 'blur(16px)',
              }}
            >
              <div>
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 mb-5">
                  <svg className="w-6 h-6" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a1 1 0 110 2h-3a1 1 0 01-1-1v-2a1 1 0 00-1-1H9a1 1 0 00-1 1v2a1 1 0 01-1 1H4a1 1 0 110-2V4zm3 1h2v2H7V5zm2 4H7v2h2V9zm2-4h2v2h-2V5zm2 4h-2v2h2V9z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <h2 className="text-lg font-bold text-white">Company Profile</h2>
                  <span className="text-[0.65rem] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                    Active
                  </span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed mb-6">
                  Create and manage your company brand, mission, locations, perks, logo, banner, and social media presence for job seekers.
                </p>
              </div>

              <Link
                to="/company-profile"
                className="w-full py-3 rounded-xl font-bold text-xs text-center text-white bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
              >
                <span>Manage Company Profile</span>
                <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </Link>
            </div>

            {/* Secondary Action Card: Recruiters & Team Approvals */}
            <div
              className="rounded-3xl p-8 border border-purple-500/30 flex flex-col justify-between group transition-all hover:border-purple-500/50 hover:shadow-[0_10px_30px_rgba(168,85,247,0.1)]"
              style={{
                background: 'linear-gradient(145deg, rgba(168,85,247,0.08), rgba(13,17,23,0.85))',
                backdropFilter: 'blur(16px)',
              }}
            >
              <div>
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-purple-500/20 text-purple-400 border border-purple-500/30 mb-5">
                  <svg className="w-6 h-6" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" />
                  </svg>
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <h2 className="text-lg font-bold text-white">Recruiter Approvals</h2>
                  <span className="text-[0.65rem] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300">
                    Live
                  </span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed mb-6">
                  Review pending recruiter join requests, grant recruiter privileges, and manage your company's talent acquisition team.
                </p>
              </div>

              <div className="pt-2">
                <a
                  href="#recruiter-requests-section"
                  className="w-full py-3 rounded-xl font-bold text-xs text-center text-white bg-gradient-to-r from-purple-600 to-indigo-500 hover:from-purple-500 hover:to-indigo-400 transition-all shadow-lg shadow-purple-500/20 flex items-center justify-center gap-2"
                >
                  <span>Review Recruiter Requests</span>
                  <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M16.707 10.293a1 1 0 010 1.414l-6 6a1 1 0 01-1.414 0l-6-6a1 1 0 111.414-1.414L9 14.586V3a1 1 0 012 0v11.586l4.293-4.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </a>
              </div>
            </div>
          </div>

          {/* Recruiter Requests Manager Section */}
          <div id="recruiter-requests-section" className="mt-10 scroll-mt-24">
            <RecruiterRequestsManager />
          </div>
        </main>
      </div>
    );
  }

  // ─── Recruiter Dashboard ───────────────────────────────────────────────────
  if (isRecruiter) {
    return (
      <div
        className="min-h-screen relative text-slate-100"
        style={{
          background:
            'radial-gradient(ellipse 80% 40% at 50% -20%, rgba(168,85,247,0.14) 0%, transparent 60%), #030712',
        }}
      >
        {/* Background Orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
          <div
            className="absolute w-[500px] h-[500px] rounded-full blur-[80px] animate-orb-1 opacity-25"
            style={{
              background: 'radial-gradient(circle, rgba(168,85,247,0.25), transparent 70%)',
              top: '-120px',
              left: '-100px',
            }}
          />
          <div
            className="absolute w-[400px] h-[400px] rounded-full blur-[80px] animate-orb-2 opacity-20"
            style={{
              background: 'radial-gradient(circle, rgba(99,102,241,0.2), transparent 70%)',
              bottom: '-100px',
              right: '-80px',
            }}
          />
        </div>

        {/* Recruiter Navbar */}
        <nav
          className="sticky top-0 z-50 flex items-center justify-between px-6 py-4"
          style={{
            background: 'rgba(3,7,18,0.8)',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
          }}
        >
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 shrink-0 logo-glow">
              <svg viewBox="0 0 40 40" fill="none">
                <circle cx="20" cy="20" r="18" stroke="url(#rg)" strokeWidth="2.5" />
                <path d="M13 20 L18 25 L27 15" stroke="url(#rg)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                <defs>
                  <linearGradient id="rg" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#a855f7" />
                    <stop offset="1" stopColor="#6366f1" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[1.15rem] font-bold tracking-tight brand-gradient-text">JobLens</span>
              <span
                className="text-[0.65rem] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full"
                style={{
                  background: 'linear-gradient(135deg, rgba(168,85,247,0.25), rgba(99,102,241,0.25))',
                  border: '1px solid rgba(168,85,247,0.4)',
                  color: '#c084fc',
                }}
              >
                Recruiter {companyDisplayName ? `• ${companyDisplayName}` : ''}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/profile"
              id="recruiter-profile-btn"
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-purple-500/30 transition-all cursor-pointer group"
            >
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-[0.7rem] font-bold text-white tracking-wider shrink-0"
                style={{ background: 'linear-gradient(135deg, #a855f7, #6366f1)' }}
              >
                {initials}
              </div>
              <span className="text-xs font-semibold text-slate-300 group-hover:text-white transition-colors">
                Profile
              </span>
            </Link>

            <button
              id="logout-btn"
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs text-slate-400 cursor-pointer transition-all duration-200 hover:text-slate-100 hover:border-red-400"
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clipRule="evenodd" />
              </svg>
              Sign Out
            </button>
          </div>
        </nav>

        {/* Recruiter Main */}
        <main className={`mx-auto px-6 py-12 relative z-10 ${user?.companyId && user?.company ? 'max-w-5xl' : 'max-w-[700px] text-center'}`}>
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-100 mb-2">
              Welcome back,{' '}
              <span className="gradient-text">{user?.name ?? 'Recruiter'}</span> 👋
            </h1>
            <p className="text-sm text-slate-400">
              Recruiter Command Center {companyDisplayName ? `• ${companyDisplayName}` : ''}
            </p>
          </div>

          {user?.companyId && user.company ? (
            <RecruiterJobManager />
          ) : (
            <>
              {/* Company Approval Status Banners for Recruiter awaiting approval */}
              <div className="mb-8 text-left animate-fadeIn">
                {user?.pendingRequest?.status === 'rejected' ? (
                  <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 flex items-start gap-3.5">
                    <span className="text-xl shrink-0">❌</span>
                    <div className="flex-1">
                      <h3 className="text-sm font-bold text-rose-200">Company Join Request Declined</h3>
                      <p className="text-xs text-rose-300/80 mt-0.5 leading-relaxed">
                        The administrator of <strong>{user.pendingRequest.company?.companyName || 'the requested company'}</strong> declined your request to join as recruiter.
                      </p>
                      <Link
                        to="/profile"
                        className="inline-flex items-center gap-1 mt-2.5 text-xs font-semibold text-rose-200 hover:text-white underline underline-offset-2"
                      >
                        Select Another Company in Account Settings →
                      </Link>
                    </div>
                  </div>
                ) : user?.pendingRequest?.status === 'pending' ? (
                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 flex items-start gap-3.5">
                    <span className="text-xl shrink-0">⏳</span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <h3 className="text-sm font-bold text-amber-200">Company Approval Pending</h3>
                        <span className="text-[0.65rem] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-200 border border-amber-500/40">
                          Awaiting Admin Review
                        </span>
                      </div>
                      <p className="text-xs text-amber-300/80 mt-1 leading-relaxed">
                        Your request to join <strong>{user.pendingRequest.company?.companyName || 'your selected company'}</strong> as a recruiter has been submitted. The Company Admin must approve your request before you can publish listings.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-slate-800/60 border border-white/[0.08] text-slate-300 flex items-start gap-3.5">
                    <span className="text-xl shrink-0">🏢</span>
                    <div className="flex-1">
                      <h3 className="text-sm font-bold text-slate-200">No Company Linked</h3>
                      <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                        You have not selected a company to represent yet.
                      </p>
                      <Link
                        to="/profile"
                        className="inline-flex items-center gap-1 mt-2 text-xs font-semibold text-purple-400 hover:text-purple-300 underline underline-offset-2"
                      >
                        Connect with a Company in Account Settings →
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              <div
                className="rounded-3xl p-12 text-center border border-white/[0.08]"
                style={{
                  background: 'rgba(13,17,23,0.75)',
                  backdropFilter: 'blur(16px)',
                  boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
                }}
              >
                <div className="w-14 h-14 mx-auto mb-4 rounded-2xl flex items-center justify-center bg-purple-500/10 text-purple-400 border border-purple-500/20">
                  <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <h2 className="text-lg font-bold text-slate-200 mb-1">Company Access Required</h2>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  Once your company affiliation is approved by the Company Admin, you will be able to publish and manage job postings here.
                </p>
              </div>
            </>
          )}
        </main>
      </div>
    );
  }

  // ─── Candidate (Job Seeker) Dashboard ─────────────────────────────────────
  const features = [
    {
      icon: (
        <svg className="w-[22px] h-[22px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
      title: 'View Job Posts',
      description: 'Explore and discover active job openings published by verified recruiters.',
      href: '/jobs',
      live: true,
    },
    {
      icon: (
        <svg className="w-[22px] h-[22px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
        </svg>
      ),
      title: 'Job Tracker',
      description: 'Organize and monitor all your applications in one place.',
      href: '/tracker',
      live: true,
    },
    {
      icon: (
        <svg className="w-[22px] h-[22px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
      title: 'ATS Resume Score',
      description: 'Get AI-powered resume analysis and beat ATS filters.',
      href: '/ats',
      live: true,
    },
    {
      icon: (
        <svg className="w-[22px] h-[22px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path strokeLinecap="round" strokeLinejoin="round" d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
        </svg>
      ),
      title: 'AI Interview Practice',
      description: 'Practice with role-specific AI interview questions.',
      href: undefined,
      live: false,
    },
    {
      icon: (
        <svg className="w-[22px] h-[22px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      title: 'Resume Builder',
      description: 'Create professional resumes in minutes.',
      href: '/resume-builder',
      live: true,
    },
  ];

  const stats = [
    { value: '0', label: 'Applications' },
    { value: '—', label: 'ATS Score' },
    { value: '0', label: 'Interviews' },
    { value: '0', label: 'Resumes' },
  ];

  return (
    <div
      className="min-h-screen relative"
      style={{
        background:
          'radial-gradient(ellipse 80% 40% at 50% -20%, rgba(99,102,241,0.12) 0%, transparent 60%), #030712',
      }}
    >
      {/* Background Orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div
          className="absolute w-[500px] h-[500px] rounded-full blur-[80px] animate-orb-1 opacity-30"
          style={{
            background: 'radial-gradient(circle, rgba(99,102,241,0.25), transparent 70%)',
            top: '-120px',
            left: '-100px',
          }}
        />
        <div
          className="absolute w-[400px] h-[400px] rounded-full blur-[80px] animate-orb-2 opacity-20"
          style={{
            background: 'radial-gradient(circle, rgba(167,139,250,0.2), transparent 70%)',
            bottom: '-100px',
            right: '-80px',
          }}
        />
      </div>

      {/* Navbar */}
      <nav
        className="sticky top-0 z-50 flex items-center justify-between px-6 py-4"
        style={{
          background: 'rgba(3,7,18,0.8)',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
        }}
      >
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 shrink-0 logo-glow">
            <svg viewBox="0 0 40 40" fill="none">
              <circle cx="20" cy="20" r="18" stroke="url(#g3)" strokeWidth="2.5" />
              <path d="M13 20 L18 25 L27 15" stroke="url(#g3)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              <defs>
                <linearGradient id="g3" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#818cf8" />
                  <stop offset="1" stopColor="#a78bfa" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[1.15rem] font-bold tracking-tight brand-gradient-text">JobLens</span>
            <span
              className="text-[0.65rem] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
              style={{
                background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(167,139,250,0.2))',
                border: '1px solid rgba(99,102,241,0.3)',
                color: '#818cf8',
              }}
            >
              Job Seeker
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/jobs"
            id="candidate-job-posts-nav-btn"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/25 hover:border-indigo-500/40 text-xs font-semibold text-indigo-300 hover:text-white transition-all cursor-pointer"
          >
            <svg className="w-3.5 h-3.5 text-indigo-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M6 6V5a3 3 0 013-3h2a3 3 0 013 3v1h2a2 2 0 012 2v3.57A22.952 22.952 0 0110 13a22.95 22.95 0 01-8-1.43V8a2 2 0 012-2h2zm2-1a1 1 0 011-1h2a1 1 0 011 1v1H8V5zm1 5a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1z" clipRule="evenodd" />
              <path d="M2 13.692V16a2 2 0 002 2h12a2 2 0 002-2v-2.308A24.974 24.974 0 0110 15c-2.796 0-5.487-.46-8-1.308z" />
            </svg>
            <span>Job Posts</span>
          </Link>

          <Link
            to="/profile"
            id="candidate-profile-btn"
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-indigo-500/30 transition-all cursor-pointer group"
          >
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-[0.7rem] font-bold text-white tracking-wider shrink-0"
              style={{ background: 'linear-gradient(135deg, #6366f1, #a78bfa)' }}
            >
              {initials}
            </div>
            <span className="text-xs font-semibold text-slate-300 group-hover:text-white transition-colors">
              Profile
            </span>
          </Link>

          {/* Logout */}
          <button
            id="logout-btn"
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs text-slate-400 cursor-pointer transition-all duration-200 hover:text-slate-100"
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
            }}
            onMouseOver={(e) => (e.currentTarget.style.borderColor = 'rgba(248,113,113,0.4)')}
            onMouseOut={(e) => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)')}
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clipRule="evenodd" />
            </svg>
            Sign Out
          </button>
        </div>
      </nav>

      {/* Candidate Main */}
      <main className="max-w-[1100px] mx-auto px-6 py-12 relative z-10">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-[2.75rem] font-extrabold tracking-tight text-slate-100 mb-3">
            Welcome back,{' '}
            <span className="gradient-text">{user?.name ?? 'there'}</span> 👋
          </h1>
          <p className="text-base text-slate-400 max-w-md mx-auto leading-relaxed">
            Your AI-powered job search command center. Everything you need to land your dream job.
          </p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {stats.map(({ value, label }) => (
            <div
              key={label}
              className="rounded-2xl p-6 text-center transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_8px_32px_rgba(0,0,0,0.3)]"
              style={{
                background: 'rgba(13,17,23,0.75)',
                border: '1px solid rgba(255,255,255,0.08)',
                backdropFilter: 'blur(12px)',
              }}
            >
              <span
                className="block text-3xl font-extrabold tracking-tight"
                style={{
                  background: 'linear-gradient(135deg, #818cf8, #a78bfa)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                {value}
              </span>
              <span className="block text-[0.72rem] text-slate-500 mt-1 uppercase tracking-widest font-medium">
                {label}
              </span>
            </div>
          ))}
        </div>

        {/* Feature cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {features.map(({ icon, title, description, href, live }) => {
            const cardContent = (
              <>
                <div
                  className="w-11 h-11 shrink-0 rounded-lg flex items-center justify-center text-indigo-400"
                  style={{
                    background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(167,139,250,0.15))',
                    border: '1px solid rgba(99,102,241,0.2)',
                  }}
                >
                  {icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <h3 className="text-[0.95rem] font-semibold text-slate-100">{title}</h3>
                    {live ? (
                      <span
                        className="text-[0.68rem] font-semibold px-2 py-0.5 rounded-full uppercase tracking-widest whitespace-nowrap text-green-400"
                        style={{ background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.25)' }}
                      >
                        ● Live
                      </span>
                    ) : (
                      <span
                        className="text-[0.68rem] font-semibold px-2 py-0.5 rounded-full uppercase tracking-widest whitespace-nowrap text-indigo-400"
                        style={{
                          background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(167,139,250,0.2))',
                          border: '1px solid rgba(99,102,241,0.25)',
                        }}
                      >
                        Coming Soon
                      </span>
                    )}
                  </div>
                  <p className="text-[0.82rem] text-slate-500 leading-relaxed">{description}</p>
                </div>
                {live && (
                  <div className="self-center shrink-0 text-slate-600 group-hover:text-indigo-400 transition-colors">
                    <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                )}
              </>
            );

            const sharedCls = `flex gap-4 items-start rounded-2xl p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_8px_40px_rgba(0,0,0,0.35)] group ${
              live ? 'cursor-pointer' : 'cursor-default'
            }`;
            const sharedStyle = {
              background: 'rgba(13,17,23,0.75)',
              border: '1px solid rgba(255,255,255,0.08)',
              backdropFilter: 'blur(12px)',
            };

            return href ? (
              <Link
                key={title}
                to={href}
                className={sharedCls}
                style={sharedStyle}
                onMouseOver={(e) => (e.currentTarget.style.borderColor = 'rgba(99,102,241,0.35)')}
                onMouseOut={(e) => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)')}
              >
                {cardContent}
              </Link>
            ) : (
              <div
                key={title}
                className={sharedCls}
                style={sharedStyle}
                onMouseOver={(e) => (e.currentTarget.style.borderColor = 'rgba(99,102,241,0.25)')}
                onMouseOut={(e) => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)')}
              >
                {cardContent}
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
