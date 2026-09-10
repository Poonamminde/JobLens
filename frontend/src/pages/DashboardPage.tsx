import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { PageContainer, PageHeader, Card, Badge, Button } from '../components/common';
import RecruiterRequestsManager from '../components/RecruiterRequestsManager';
import RecruiterJobManager from '../components/recruiter/jobpost/RecruiterJobManager';

export default function DashboardPage() {
  const { user } = useAuth();

  const isCompanyAdmin = user?.role === 'company_admin';
  const isRecruiter = user?.role === 'recruiter';
  const companyDisplayName = user?.company?.companyName || '';

  // ─── Company Admin Dashboard ────────────────────────────────────────────────
  if (isCompanyAdmin) {
    return (
      <PageContainer maxWidth="lg">
        <PageHeader
          title={`Welcome back, ${user?.name ?? 'Company Admin'} 👋`}
          subtitle={`Company Administration Center ${companyDisplayName ? `• ${companyDisplayName}` : ''}`}
          badge={<Badge variant="emerald" size="sm" dot>Admin Console</Badge>}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {/* Primary Action Card: Manage Company Profile */}
          <Card
            variant="default"
            hoverable
            className="flex flex-col justify-between gap-4 border-emerald-500/20"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  <svg className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
                    <path
                      fillRule="evenodd"
                      d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a1 1 0 110 2h-3a1 1 0 01-1-1v-2a1 1 0 00-1-1H9a1 1 0 00-1 1v2a1 1 0 01-1 1H4a1 1 0 110-2V4zm3 1h2v2H7V5zm2 4H7v2h2V9zm2-4h2v2h-2V5zm2 4h-2v2h2V9z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <Badge variant="emerald" size="xs">Active</Badge>
              </div>

              <h2 className="text-base font-bold text-white mb-1">Company Profile</h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                Create and manage your company brand, mission, locations, perks, logo, banner, and social media presence for job seekers.
              </p>
            </div>

            <Link to="/company-profile" className="w-full">
              <Button variant="primary" size="sm" className="w-full bg-emerald-600 hover:bg-emerald-500 shadow-emerald-500/20">
                <span>Manage Company Profile →</span>
              </Button>
            </Link>
          </Card>

          {/* Company Job Posts Card */}
          <Card
            variant="default"
            hoverable
            className="flex flex-col justify-between gap-4 border-indigo-500/20"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                  </svg>
                </div>
                <Badge variant="indigo" size="xs">Company</Badge>
              </div>

              <h2 className="text-base font-bold text-white mb-1">Company Job Posts</h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                View, publish, and manage all job openings created across your company and track candidate applications.
              </p>
            </div>

            <Link to="/jobs" className="w-full">
              <Button variant="primary" size="sm" className="w-full">
                <span>View All Company Posts →</span>
              </Button>
            </Link>
          </Card>

          {/* Secondary Action Card: Recruiters & Team Approvals */}
          <Card
            variant="default"
            hoverable
            className="flex flex-col justify-between gap-4 border-purple-500/20"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-purple-500/20 text-purple-400 border border-purple-500/30">
                  <svg className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" />
                  </svg>
                </div>
                <Badge variant="purple" size="xs" dot>Live</Badge>
              </div>

              <h2 className="text-base font-bold text-white mb-1">Recruiter Approvals</h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                Review pending recruiter join requests, grant recruiter privileges, and manage your company's talent acquisition team.
              </p>
            </div>

            <a href="#recruiter-requests-section" className="w-full">
              <Button variant="secondary" size="sm" className="w-full">
                <span>Review Recruiter Requests ↓</span>
              </Button>
            </a>
          </Card>
        </div>

        {/* Recruiter Requests Manager Section */}
        <div id="recruiter-requests-section" className="scroll-mt-20 pt-2">
          <RecruiterRequestsManager />
        </div>
      </PageContainer>
    );
  }

  // ─── Recruiter Dashboard ───────────────────────────────────────────────────
  if (isRecruiter) {
    return (
      <PageContainer maxWidth="lg">
        <PageHeader
          title={`Welcome back, ${user?.name ?? 'Recruiter'} 👋`}
          subtitle={`Recruiter Command Center ${companyDisplayName ? `• ${companyDisplayName}` : ''}`}
          badge={<Badge variant="purple" size="sm" dot>Recruiter</Badge>}
        />

        <RecruiterJobManager />
      </PageContainer>
    );
  }

  // ─── Candidates (Job Seekers) are redirected to Explore Jobs ───────────────
  return <Navigate to="/jobs" replace />;
}
