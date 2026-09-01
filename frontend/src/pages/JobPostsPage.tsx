import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { UserJobExplorer } from '../components/jobs';

export default function JobPostsPage() {
  return (
    <div
      className="min-h-screen relative text-slate-100"
      style={{
        background:
          'radial-gradient(ellipse 80% 40% at 50% -20%, rgba(99,102,241,0.12) 0%, transparent 60%), #030712',
      }}
    >
      {/* Background Orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div
          className="absolute w-[500px] h-[500px] rounded-full blur-[80px] animate-orb-1 opacity-25"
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

      {/* Reusable Navbar */}
      <Navbar breadcrumbs={[{ label: 'Job Posts' }]}>
        <Link
          to="/dashboard"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-indigo-500/30 text-xs font-semibold text-slate-300 hover:text-white transition-all cursor-pointer"
        >
          <svg className="w-3.5 h-3.5 text-slate-400" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
          </svg>
          <span>Dashboard</span>
        </Link>
      </Navbar>

      {/* Main Content */}
      <main className="max-w-[1200px] mx-auto px-6 py-8 relative z-10 space-y-6">
        <UserJobExplorer />
      </main>
    </div>
  );
}
