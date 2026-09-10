import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  fetchMySubmittedApplications,
  withdrawJobApplication,
  type CandidateApplication,
  type CandidateApplicationStatus,
} from '../../api/jobPostApi';
import { Card, Badge, SearchInput, Button } from '../common';
import type { BadgeVariant } from '../common';
import WithdrawConfirmModal from './WithdrawConfirmModal';

interface PopulatedCompany {
  companyName: string;
  logoUrl?: string;
  industry?: string;
  website?: string;
}

interface PopulatedJobPost {
  _id: string;
  title: string;
  location: string;
  workplaceType: string;
  employmentType: string;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency?: string;
  status?: string;
  companyId?: PopulatedCompany;
}

const STATUS_CONFIG: Record<
  CandidateApplicationStatus,
  { label: string; variant: BadgeVariant; description: string }
> = {
  pending: {
    label: 'Pending Review',
    variant: 'amber',
    description: 'Submitted and awaiting recruiter review',
  },
  reviewed: {
    label: 'Under Review',
    variant: 'blue',
    description: 'Application is being reviewed by the hiring team',
  },
  shortlisted: {
    label: 'Shortlisted',
    variant: 'purple',
    description: 'You have been shortlisted for interviews',
  },
  accepted: {
    label: 'Offer Accepted',
    variant: 'emerald',
    description: 'Offer received and accepted',
  },
  rejected: {
    label: 'Not Selected',
    variant: 'rose',
    description: 'Application was not selected',
  },
};

export default function JobLensApplicationsList() {
  const [applications, setApplications] = useState<CandidateApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeStatus, setActiveStatus] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');

  // Withdraw state
  const [withdrawTarget, setWithdrawTarget] = useState<{
    jobPostId: string;
    jobTitle: string;
    companyName: string;
  } | null>(null);
  const [withdrawing, setWithdrawing] = useState(false);

  const loadApplications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchMySubmittedApplications();
      setApplications(data);
    } catch {
      setError('Failed to load your JobLens applications. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadApplications();
  }, [loadApplications]);

  const handleWithdrawConfirm = async () => {
    if (!withdrawTarget) return;
    setWithdrawing(true);
    try {
      await withdrawJobApplication(withdrawTarget.jobPostId);
      setApplications((prev) =>
        prev.filter((app) => {
          const id =
            typeof app.jobPostId === 'object' && app.jobPostId !== null
              ? app.jobPostId._id
              : String(app.jobPostId || '');
          return id !== withdrawTarget.jobPostId;
        })
      );
      setWithdrawTarget(null);
    } catch {
      alert('Failed to withdraw application. Please try again.');
    } finally {
      setWithdrawing(false);
    }
  };

  // Filtered applications
  const filteredApplications = applications.filter((app) => {
    if (activeStatus && app.status !== activeStatus) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const job = app.jobPostId as PopulatedJobPost;
      const titleMatch = job?.title?.toLowerCase().includes(q) ?? false;
      const companyMatch =
        job?.companyId?.companyName?.toLowerCase().includes(q) ?? false;
      const locationMatch = job?.location?.toLowerCase().includes(q) ?? false;
      if (!titleMatch && !companyMatch && !locationMatch) return false;
    }

    return true;
  });

  // Calculate status counts
  const counts = applications.reduce(
    (acc, app) => {
      acc[app.status] = (acc[app.status] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const statusTabs = [
    { label: 'All', value: '', count: applications.length },
    { label: 'Pending', value: 'pending', count: counts['pending'] || 0 },
    { label: 'Under Review', value: 'reviewed', count: counts['reviewed'] || 0 },
    { label: 'Shortlisted', value: 'shortlisted', count: counts['shortlisted'] || 0 },
    { label: 'Accepted', value: 'accepted', count: counts['accepted'] || 0 },
    { label: 'Rejected', value: 'rejected', count: counts['rejected'] || 0 },
  ];

  return (
    <div className="space-y-3.5">
      {/* Top Filter Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
        <div className="flex-1 max-w-md">
          <SearchInput
            placeholder="Search by job title, company, or location..."
            value={searchQuery}
            onChange={setSearchQuery}
            size="sm"
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
          {statusTabs.map((tab) => {
            const isActive = activeStatus === tab.value;

            return (
              <button
                key={tab.label}
                type="button"
                onClick={() => setActiveStatus(tab.value)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer whitespace-nowrap border ${
                  isActive
                    ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/20'
                    : 'bg-slate-950/70 text-slate-400 hover:text-slate-200 hover:bg-slate-900 hover:border-slate-700 border-slate-800'
                }`}
              >
                <span>{tab.label}</span>
                {!loading && (
                  <span
                    className={`px-1.5 py-0.2 rounded-md text-[0.65rem] font-bold ${
                      isActive
                        ? 'bg-indigo-700/80 text-white'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 20 20" fill="currentColor">
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
          <span>{error}</span>
          <button
            onClick={() => void loadApplications()}
            className="ml-auto text-xs font-bold underline hover:no-underline cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="rounded-2xl h-44 bg-slate-900/40 border border-slate-800/80 animate-pulse"
            />
          ))}
        </div>
      ) : filteredApplications.length === 0 ? (
        /* Empty State */
        <Card variant="compact" className="flex flex-col items-center justify-center py-12 px-4 text-center">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-3">
            <svg
              className="w-6 h-6 text-indigo-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h3 className="text-base font-bold text-slate-200 mb-1">
            No JobLens applications found
          </h3>
          <p className="text-xs text-slate-400 max-w-sm mb-4">
            {searchQuery || activeStatus
              ? 'No applications match your active filters. Try searching for a different keyword or resetting filters.'
              : 'You have not submitted any job applications on JobLens yet. Browse active openings to get started.'}
          </p>

          {searchQuery || activeStatus ? (
            <Button
              variant="secondary"
              size="xs"
              onClick={() => {
                setSearchQuery('');
                setActiveStatus('');
              }}
            >
              Reset Filters
            </Button>
          ) : (
            <Link to="/jobs">
              <Button variant="primary" size="sm">
                Explore Job Openings →
              </Button>
            </Link>
          )}
        </Card>
      ) : (
        /* Applications Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {filteredApplications.map((app) => {
            const job = app.jobPostId as PopulatedJobPost;
            const statusConfig = STATUS_CONFIG[app.status] || STATUS_CONFIG.pending;
            const company = job?.companyId;
            const jobPostId = job?._id || (typeof app.jobPostId === 'string' ? app.jobPostId : '');

            return (
              <Card
                key={app._id}
                variant="compact"
                hoverable
                className="flex flex-col justify-between gap-3"
              >
                <div>
                  {/* Top: Company + Status */}
                  <div className="flex items-start justify-between gap-2.5 mb-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {company?.logoUrl ? (
                        <img
                          src={company.logoUrl}
                          alt={company.companyName}
                          className="w-9 h-9 rounded-xl object-cover bg-slate-950 border border-slate-800 shrink-0"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-xl border border-slate-800 bg-slate-950/80 flex items-center justify-center text-xs font-bold text-indigo-300 shrink-0 shadow-sm">
                          {company?.companyName?.slice(0, 2).toUpperCase() || 'JL'}
                        </div>
                      )}

                      <div className="min-w-0">
                        <Link
                          to={`/jobs/${jobPostId}`}
                          className="text-sm font-semibold text-white hover:text-indigo-400 transition-colors block truncate"
                        >
                          {job?.title || 'Job Opening'}
                        </Link>
                        <p className="text-xs font-medium text-slate-400 truncate mt-0.5">
                          {company?.companyName || 'Verified Employer'}
                        </p>
                      </div>
                    </div>

                    {/* Status Badge */}
                    <Badge
                      variant={statusConfig.variant}
                      size="xs"
                      dot
                      className="shrink-0"
                      title={statusConfig.description}
                    >
                      {statusConfig.label}
                    </Badge>
                  </div>

                  {/* Metadata: Location, Workplace, Employment, Date */}
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400 mt-2">
                    {job?.location && (
                      <span className="flex items-center gap-1">📍 {job.location}</span>
                    )}
                    {job?.workplaceType && (
                      <>
                        <span>•</span>
                        <span className="capitalize">{job.workplaceType}</span>
                      </>
                    )}
                    {job?.employmentType && (
                      <>
                        <span>•</span>
                        <span className="capitalize">{job.employmentType}</span>
                      </>
                    )}
                    <span>•</span>
                    <span>
                      {new Date(app.createdAt).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>

                  {/* Salary (if provided) */}
                  {(job?.salaryMin || job?.salaryMax) && (
                    <div className="mt-2">
                      <span className="inline-block text-[11px] font-medium text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full">
                        💰 {job.salaryCurrency || 'INR'} {job.salaryMin ? job.salaryMin.toLocaleString() : ''}
                        {job.salaryMin && job.salaryMax ? ' – ' : ''}
                        {job.salaryMax ? job.salaryMax.toLocaleString() : ''}
                      </span>
                    </div>
                  )}

                  {/* Interview Scheduled Alert Banner */}
                  {app.interviewDate && (
                    <div className="mt-2.5 p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/25 flex items-center gap-2 text-xs text-indigo-200">
                      <span className="text-sm">📅</span>
                      <div>
                        <strong>Interview:</strong>{' '}
                        {new Date(app.interviewDate).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </div>
                  )}

                  {/* Recruiter Notes / Feedback */}
                  {app.recruiterNotes && (
                    <div className="mt-2 p-2 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-300">
                      <span className="text-slate-400 font-semibold block mb-0.5 text-[0.7rem]">
                        💬 Feedback:
                      </span>
                      <p className="italic text-slate-300/90 leading-relaxed text-[0.72rem]">
                        "{app.recruiterNotes}"
                      </p>
                    </div>
                  )}
                </div>

                {/* Footer Controls */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-800 mt-0.5">
                  <Link
                    to={`/jobs/${jobPostId}`}
                    className="text-xs font-medium text-indigo-400 hover:text-indigo-300 transition-colors inline-flex items-center gap-1"
                  >
                    View Job →
                  </Link>

                  {/* Withdraw Button */}
                  {app.status !== 'accepted' && (
                    <button
                      type="button"
                      onClick={() =>
                        setWithdrawTarget({
                          jobPostId,
                          jobTitle: job?.title || 'Job Opening',
                          companyName: company?.companyName || 'the employer',
                        })
                      }
                      className="text-xs font-medium text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                    >
                      Withdraw
                    </button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Withdraw Modal */}
      {withdrawTarget && (
        <WithdrawConfirmModal
          jobTitle={withdrawTarget.jobTitle}
          companyName={withdrawTarget.companyName}
          onConfirm={handleWithdrawConfirm}
          onCancel={() => setWithdrawTarget(null)}
          loading={withdrawing}
        />
      )}
    </div>
  );
}
