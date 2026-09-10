import { useState, useEffect, useCallback } from 'react';
import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import {
  fetchExploreJobPostById,
  fetchApplicationStatus,
  withdrawJobApplication,
  type JobPost,
  type CompanySummary,
  type CandidateApplication,
  type CandidateApplicationStatus,
} from '../api/jobPostApi';
import ApplyJobModal from '../components/jobs/ApplyJobModal';

const STATUS_CONFIG: Record<
  CandidateApplicationStatus,
  { label: string; badge: string }
> = {
  pending: {
    label: 'Pending Review',
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  },
  reviewed: {
    label: 'Reviewed',
    badge: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  },
  shortlisted: {
    label: 'Shortlisted',
    badge: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
  },
  accepted: {
    label: 'Offer Accepted',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  },
  rejected: {
    label: 'Not Selected',
    badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  },
};

export default function JobPostDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const isHiringTeam = user?.role === 'recruiter' || user?.role === 'company_admin';
  const backLabel =
    user?.role === 'company_admin'
      ? 'Back to Company Job Posts'
      : user?.role === 'recruiter'
      ? 'Back to My Job Posts'
      : 'Back to Explore Jobs';

  const [job, setJob] = useState<JobPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Candidate application status state
  const [hasApplied, setHasApplied] = useState(false);
  const [application, setApplication] = useState<CandidateApplication | null>(null);
  const [checkingApp, setCheckingApp] = useState(false);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [applyFeedback, setApplyFeedback] = useState<string | null>(null);
  const [withdrawing, setWithdrawing] = useState(false);

  const handleWithdraw = async () => {
    if (!job?._id) return;
    const confirmWithdraw = window.confirm(
      'Are you sure you want to withdraw your application? This will cancel your consideration for this role.'
    );
    if (!confirmWithdraw) return;

    try {
      setWithdrawing(true);
      await withdrawJobApplication(job._id);
      setHasApplied(false);
      setApplication(null);
      setJob((prev) => (prev ? { ...prev, hasApplied: false, userApplication: null } : prev));
      setApplyFeedback('✓ Your application has been withdrawn.');
      setTimeout(() => setApplyFeedback(null), 5000);
    } catch (err) {
      console.error('Failed to withdraw application:', err);
      alert(err instanceof Error ? err.message : 'Failed to withdraw application');
    } finally {
      setWithdrawing(false);
    }
  };

  const loadApplicationStatus = useCallback(
    async (jobId: string) => {
      if (isHiringTeam) {
        setHasApplied(false);
        setApplication(null);
        return;
      }

      try {
        setCheckingApp(true);
        const res = await fetchApplicationStatus(jobId);
        if (res.hasApplied) {
          setHasApplied(true);
          setApplication(res.application || null);
        }
      } catch (err) {
        console.error('Failed to check application status:', err);
      } finally {
        setCheckingApp(false);
      }
    },
    [isHiringTeam]
  );

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    fetchExploreJobPostById(id)
      .then((data) => {
        setJob(data);
        if (data?.hasApplied) {
          setHasApplied(true);
          if (data.userApplication) {
            setApplication(data.userApplication as CandidateApplication);
          }
        }
        if (data?._id) {
          void loadApplicationStatus(data._id);
        }
      })
      .catch((err) => {
        console.error('Failed to load job post details:', err);
        setError(err instanceof Error ? err.message : 'Job post not found or no longer active');
      })
      .finally(() => setLoading(false));
  }, [id, loadApplicationStatus]);

  const isApplied = Boolean(hasApplied || job?.hasApplied || application);

  // Check URL query param to auto-open apply modal if requested (e.g. ?apply=true)
  useEffect(() => {
    if (searchParams.get('apply') === 'true' && !isApplied && !loading && job) {
      if (!isAuthenticated) {
        navigate(`/login?redirect=/jobs/${job._id}`);
      } else if (!isHiringTeam) {
        setIsApplyModalOpen(true);
      }
    }
  }, [searchParams, isApplied, loading, job, isAuthenticated, isHiringTeam, navigate]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard error
    }
  };

  const handleApplyClick = () => {
    if (!isAuthenticated) {
      navigate(`/login?redirect=/jobs/${job?._id || id}`);
    } else {
      setIsApplyModalOpen(true);
    }
  };

  const handleApplySuccess = () => {
    setHasApplied(true);
    setApplyFeedback('🎉 Your application has been successfully submitted to the recruiter!');
    if (id) {
      void loadApplicationStatus(id);
    }
    setTimeout(() => setApplyFeedback(null), 8000);
  };

  const company =
    job && typeof job.companyId === 'object' && job.companyId !== null
      ? (job.companyId as CompanySummary)
      : null;

  const companyName = company?.companyName || 'Verified Company';
  const companyLogo = company?.logoUrl;
  const companyIndustry = company?.industry;
  const companyWebsite = company?.website;
  const companyHeadquarters = company?.headquarters;
  const companyTagline = company?.tagline;

  const companyInitials = companyName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const salaryText =
    job && job.salaryMin !== undefined && job.salaryMax !== undefined
      ? `${job.salaryCurrency} ${job.salaryMin.toLocaleString()} – ${job.salaryMax.toLocaleString()}`
      : job?.salaryMin !== undefined
      ? `From ${job.salaryCurrency} ${job.salaryMin.toLocaleString()}`
      : job?.salaryMax !== undefined
      ? `Up to ${job.salaryCurrency} ${job.salaryMax.toLocaleString()}`
      : 'Competitive Salary';

  const postedDate = job?.createdAt
    ? new Date(job.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : null;

  const appStatusConfig = application
    ? STATUS_CONFIG[application.status] || STATUS_CONFIG.pending
    : null;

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

      {/* Main Content Area */}
      <main className="max-w-[1040px] mx-auto px-4 sm:px-6 py-4 sm:py-5 relative z-10 space-y-3.5">
        {/* Navigation Breadcrumb / Back Link */}
        <Link
          to="/jobs"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors group mb-1"
        >
          <svg className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
          <span>{backLabel}</span>
        </Link>

        {/* Success Feedback Banner */}
        {applyFeedback && (
          <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 text-xs font-semibold flex items-center justify-between gap-3 shadow-md shadow-emerald-500/10 animate-fadeIn">
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 text-emerald-400 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>{applyFeedback}</span>
            </div>
            <button
              type="button"
              onClick={() => setApplyFeedback(null)}
              className="text-slate-400 hover:text-white font-bold cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {loading ? (
          /* Loading Skeleton */
          <div className="space-y-3.5 animate-pulse">
            <div className="rounded-xl p-4 sm:p-5 border border-white/[0.08] bg-slate-900/50 space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-lg bg-white/[0.08] shrink-0" />
                <div className="space-y-2 flex-1">
                  <div className="w-24 h-3 bg-white/[0.06] rounded" />
                  <div className="w-1/2 h-5 bg-white/[0.08] rounded" />
                  <div className="flex gap-1.5">
                    <div className="w-16 h-4 bg-white/[0.06] rounded-md" />
                    <div className="w-20 h-4 bg-white/[0.06] rounded-md" />
                    <div className="w-24 h-4 bg-white/[0.06] rounded-md" />
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
              <div className="lg:col-span-2 space-y-3.5">
                <div className="rounded-xl p-5 border border-white/[0.08] bg-slate-900/50 h-64" />
              </div>
              <div className="space-y-3.5">
                <div className="rounded-xl p-4 border border-white/[0.08] bg-slate-900/50 h-56" />
              </div>
            </div>
          </div>
        ) : error || !job ? (
          /* Error State */
          <div className="rounded-xl p-8 text-center border border-dashed border-white/[0.1] bg-slate-900/40 space-y-3 max-w-md mx-auto">
            <div className="w-12 h-12 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20 flex items-center justify-center mx-auto">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h2 className="text-xs font-bold text-white">Job Post Unavailable</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              {error || 'This job opening could not be found or may have been closed by the recruiter.'}
            </p>
            <Link
              to="/jobs"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-all cursor-pointer shadow-sm"
            >
              <span>Back to Job Openings</span>
            </Link>
          </div>
        ) : (
          /* Job Details Content */
          <>
            {/* Top Hero Banner */}
            <div className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-5 shadow-2xl shadow-black/20">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="flex items-start gap-3.5 flex-1 min-w-0">
                  {/* Company Logo / Avatar */}
                  <div className="w-11 h-11 rounded-xl border border-slate-800 bg-slate-950/80 text-indigo-300 flex items-center justify-center font-bold text-sm sm:text-base shrink-0 overflow-hidden shadow-sm mt-0.5">
                    {companyLogo ? (
                      <img
                        src={companyLogo}
                        alt={companyName}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.currentTarget as HTMLElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <span>{companyInitials}</span>
                    )}
                  </div>

                  <div className="space-y-1.5 flex-1 min-w-0">
                    {/* Company */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-semibold text-slate-300">
                        {companyName}
                      </span>

                      {companyIndustry && (
                        <span className="text-[0.62rem] font-medium px-2 py-0.5 rounded bg-white/[0.04] text-slate-400 border border-white/[0.06]">
                          {companyIndustry}
                        </span>
                      )}
                    </div>

                    {/* Job Title */}
                    <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight leading-snug">
                      {job.title}
                    </h1>

                    {/* Metadata Badges */}
                    <div className="flex items-center gap-1.5 flex-wrap pt-0.5 text-[0.7rem]">
                      {isApplied && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm animate-pulse">
                          <svg className="w-3 h-3 text-emerald-400" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          <span>Applied</span>
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-medium bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                        💼 {job.workplaceType}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-medium bg-white/[0.04] border border-white/[0.06] text-slate-300">
                        📍 {job.location}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-medium bg-white/[0.04] border border-white/[0.06] text-slate-300">
                        ⏱ {job.employmentType}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-medium bg-white/[0.04] border border-white/[0.06] text-slate-300">
                        🎯 {job.experienceLevel}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-semibold bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                        💰 {salaryText}
                      </span>
                      {job.openings > 1 && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-medium bg-purple-500/10 border border-purple-500/20 text-purple-300">
                          👥 {job.openings} Openings
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Action: Apply Now, Share & Website */}
                <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 shrink-0 pt-2.5 sm:pt-0 border-t sm:border-t-0 border-white/[0.06]">
                  {postedDate && (
                    <span className="text-[0.68rem] text-slate-400">
                      Posted: <strong>{postedDate}</strong>
                    </span>
                  )}

                  {/* Apply Action in Hero */}
                  {!isHiringTeam && (
                    isApplied ? (
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-500/30">
                        <svg className="w-4 h-4 text-emerald-400" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        <span>✓ Applied</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={handleApplyClick}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/20 transition-all cursor-pointer transform hover:-translate-y-0.5 active:scale-95"
                      >
                        <span>Apply Now</span>
                        <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                      </button>
                    )
                  )}

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-700 bg-slate-950/70 text-xs font-medium text-slate-200 hover:bg-slate-900 hover:border-slate-600 transition-all cursor-pointer"
                      title="Copy Job Link"
                    >
                      <svg className="w-3.5 h-3.5 text-indigo-400" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z" />
                      </svg>
                      <span>{copied ? 'Link Copied!' : 'Share'}</span>
                    </button>

                    {companyWebsite && (
                      <a
                        href={companyWebsite.startsWith('http') ? companyWebsite : `https://${companyWebsite}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-indigo-900/60 bg-indigo-950/60 text-xs font-medium text-indigo-300 hover:bg-indigo-900/60 hover:text-white transition-all"
                      >
                        <span>Website</span>
                        <svg className="w-3 h-3" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z" />
                          <path d="M5 5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3a1 1 0 10-2 0v3H5V7h3a1 1 0 000-2H5z" />
                        </svg>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Main Content Grid: 2 Columns */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
              {/* Left Column (2 cols): Overview, Description, Skills, Call to Action */}
              <div className="lg:col-span-2 space-y-3.5">
                {/* Job Description Card */}
                <div className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-5 shadow-xl shadow-black/10 space-y-3">
                  <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
                    <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-400">
                      Role Overview & Responsibilities
                    </h2>
                  </div>

                  <div className="text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-wrap font-normal">
                    {job.description}
                  </div>
                </div>

                {/* Required Skills Card */}
                {job.skills && job.skills.length > 0 && (
                  <div className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-5 shadow-xl shadow-black/10 space-y-3">
                    <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
                      <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-400">
                        Target Skills & Technologies
                      </h2>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      {job.skills.map((skill, idx) => (
                        <span
                          key={idx}
                          className="rounded-full border border-slate-700 bg-slate-950/80 px-3 py-1 text-xs text-slate-200"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Bottom Call to Action Card */}
                {!isHiringTeam && (
                  <div
                    className={`rounded-2xl border p-5 shadow-xl shadow-black/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      isApplied
                        ? 'border-emerald-500/30 bg-emerald-950/20'
                        : 'border-slate-800/80 bg-slate-900/70'
                    }`}
                  >
                    <div>
                      <h3 className="text-sm font-semibold text-white mb-0.5">
                        {isApplied ? '✓ Application Active' : `Ready to Join ${companyName}?`}
                      </h3>
                      <p className="text-xs text-slate-300 leading-relaxed max-w-md">
                        {isApplied
                          ? `You applied for this role on ${
                              application?.createdAt
                                ? new Date(application.createdAt).toLocaleDateString()
                                : 'recently'
                            }. The recruiting team will contact you directly.`
                          : `Submit your application now to get your profile and resume in front of the hiring team.`}
                      </p>
                    </div>

                    <div className="shrink-0">
                      {isApplied ? (
                        <Link
                          to="/tracker"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium text-emerald-300 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 transition-all cursor-pointer"
                        >
                          <span>Open in Job Tracker</span>
                          <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                          </svg>
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={handleApplyClick}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-500 transition-all cursor-pointer shadow-md shadow-indigo-600/20"
                        >
                          <span>Apply for this Position</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column (1 col): Application Action/Status, Position Summary & Company Info */}
              <div className="space-y-3.5">
                {/* Application Status / Action Card for Candidates */}
                {!isHiringTeam && (
                  <div
                    className={`rounded-2xl border p-5 shadow-xl shadow-black/10 transition-all ${
                      isApplied
                        ? 'border-emerald-500/35 bg-slate-900/90'
                        : 'border-slate-800/80 bg-slate-900/70'
                    }`}
                  >
                    {checkingApp && !isApplied ? (
                      <div className="py-4 text-center text-xs text-slate-400">
                        Checking application status…
                      </div>
                    ) : isApplied ? (
                      <div className="space-y-3.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                            Application Submitted
                          </span>
                          {appStatusConfig ? (
                            <span
                              className={`text-[0.68rem] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${appStatusConfig.badge}`}
                            >
                              {appStatusConfig.label}
                            </span>
                          ) : (
                            <span className="text-[0.68rem] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border bg-emerald-500/15 text-emerald-300 border-emerald-500/30">
                              Applied
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-slate-300 leading-relaxed">
                          Your profile has been delivered to <strong>{companyName}</strong>. You will receive updates via email.
                        </p>

                        <div className="space-y-2 text-xs pt-1 border-t border-white/[0.06]">
                          <div className="flex items-center justify-between text-slate-400">
                            <span>Status:</span>
                            <span className="font-semibold text-emerald-300">
                              {appStatusConfig?.label || 'Applied'}
                            </span>
                          </div>
                          {application?.createdAt && (
                            <div className="flex items-center justify-between text-slate-400">
                              <span>Date Submitted:</span>
                              <span className="font-semibold text-slate-200">
                                {new Date(application.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-col gap-2">
                          <Link
                            to="/tracker"
                            className="block text-center w-full py-2 rounded-lg text-xs font-bold text-emerald-300 hover:text-white bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 transition-all cursor-pointer shadow-sm"
                          >
                            View in Application Tracker →
                          </Link>

                          <button
                            type="button"
                            onClick={handleWithdraw}
                            disabled={withdrawing}
                            className="text-[0.72rem] text-slate-400 hover:text-rose-400 transition-colors py-1 cursor-pointer disabled:opacity-50 text-center"
                          >
                            {withdrawing ? 'Withdrawing application…' : 'Withdraw application'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3.5">
                        <div className="space-y-1">
                          <h3 className="text-xs font-bold text-white">
                            Ready to Apply?
                          </h3>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            Submit your contact details and resume directly to the recruiting team at {companyName}.
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={handleApplyClick}
                          className="w-full py-2 rounded-lg text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-md shadow-indigo-600/30 transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-98"
                        >
                          <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 0l-3 3a1 1 0 001.414 1.414L9 9.414V13a1 1 0 102 0V9.414l1.293 1.293a1 1 0 001.414-1.414z" clipRule="evenodd" />
                          </svg>
                          <span>{isAuthenticated ? 'Apply Now' : 'Sign In to Apply'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Recruiter / Company Admin Notice Card */}
                {isHiringTeam && (
                  <div className="rounded-3xl p-5 border border-purple-500/30 bg-purple-950/20 text-xs text-purple-200">
                    <p className="font-bold mb-1">
                      {user?.role === 'company_admin' ? 'Company Admin Preview Mode' : 'Recruiter Preview Mode'}
                    </p>
                    <p className="text-slate-400">
                      You are logged in with a {user?.role === 'company_admin' ? 'company admin' : 'recruiter'} account. Candidates see an interactive application form here.
                    </p>
                  </div>
                )}

                {/* Role Highlights Summary Card */}
                <div className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-5 shadow-xl shadow-black/10 space-y-3">
                  <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-400">
                    Position Summary
                  </h3>

                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between py-1.5 border-b border-slate-800">
                      <span className="text-slate-400">Workplace Type</span>
                      <span className="font-semibold text-white">{job.workplaceType}</span>
                    </div>

                    <div className="flex items-center justify-between py-1.5 border-b border-slate-800">
                      <span className="text-slate-400">Location</span>
                      <span className="font-semibold text-white">{job.location}</span>
                    </div>

                    <div className="flex items-center justify-between py-1.5 border-b border-slate-800">
                      <span className="text-slate-400">Employment Type</span>
                      <span className="font-semibold text-white">{job.employmentType}</span>
                    </div>

                    <div className="flex items-center justify-between py-1.5 border-b border-slate-800">
                      <span className="text-slate-400">Experience Level</span>
                      <span className="font-semibold text-white">{job.experienceLevel}</span>
                    </div>

                    <div className="flex items-center justify-between py-1.5 border-b border-slate-800">
                      <span className="text-slate-400">Openings</span>
                      <span className="font-semibold text-white">{job.openings}</span>
                    </div>

                    <div className="flex items-center justify-between py-1.5 border-b border-slate-800">
                      <span className="text-slate-400">Salary</span>
                      <span className="font-bold text-emerald-400">{salaryText}</span>
                    </div>

                    {postedDate && (
                      <div className="flex items-center justify-between py-2">
                        <span className="text-slate-400">Date Posted</span>
                        <span className="font-semibold text-white">{postedDate}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Company Info Card */}
                {company && (
                  <div className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-5 shadow-xl shadow-black/10 space-y-3">
                    <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-400">
                      About the Company
                    </h3>

                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl border border-slate-800 bg-slate-950/80 text-white flex items-center justify-center font-bold text-xs shrink-0">
                        {companyLogo ? (
                          <img
                            src={companyLogo}
                            alt={companyName}
                            className="w-full h-full object-cover rounded-xl"
                            onError={(e) => {
                              (e.currentTarget as HTMLElement).style.display = 'none';
                            }}
                          />
                        ) : (
                          companyInitials
                        )}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white">{companyName}</h4>
                        {companyIndustry && (
                          <span className="text-xs text-slate-400">{companyIndustry}</span>
                        )}
                      </div>
                    </div>

                    {companyTagline && (
                      <p className="text-xs text-slate-300 italic">
                        "{companyTagline}"
                      </p>
                    )}

                    {companyHeadquarters && (
                      <div className="text-xs text-slate-400">
                        <span>Headquarters: </span>
                        <strong className="text-slate-200">{companyHeadquarters}</strong>
                      </div>
                    )}

                    {companyWebsite && (
                      <a
                        href={companyWebsite.startsWith('http') ? companyWebsite : `https://${companyWebsite}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-2 w-full py-2 rounded-xl text-xs font-medium text-indigo-300 hover:text-white border border-indigo-900/60 bg-indigo-950/60 hover:bg-indigo-900/60 transition-all cursor-pointer"
                      >
                        <span>Visit Company Website</span>
                        <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z" />
                          <path d="M5 5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3a1 1 0 10-2 0v3H5V7h3a1 1 0 000-2H5z" />
                        </svg>
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Apply Modal */}
            <ApplyJobModal
              isOpen={isApplyModalOpen}
              onClose={() => setIsApplyModalOpen(false)}
              job={job}
              onSuccess={handleApplySuccess}
            />
          </>
        )}
      </main>
    </div>
  );
}
