import { useState, useEffect, useCallback } from 'react';
import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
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
      if (user?.role === 'recruiter') {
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
    [user?.role]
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
      } else if (user?.role !== 'recruiter') {
        setIsApplyModalOpen(true);
      }
    }
  }, [searchParams, isApplied, loading, job, isAuthenticated, user?.role, navigate]);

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

      {/* Reusable Navbar */}
      <Navbar
        breadcrumbs={[
          { label: 'Job Posts', href: '/jobs' },
          ...(job ? [{ label: job.title }] : []),
        ]}
      >
        <Link
          to="/jobs"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-indigo-500/30 text-xs font-semibold text-slate-300 hover:text-white transition-all cursor-pointer"
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L4.414 9H17a1 1 0 110 2H4.414l5.293 5.293a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
          <span>All Jobs</span>
        </Link>
      </Navbar>

      {/* Main Content Area */}
      <main className="max-w-[1160px] mx-auto px-6 py-8 relative z-10 space-y-6">
        {/* Success Feedback Banner */}
        {applyFeedback && (
          <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 text-xs font-semibold flex items-center justify-between gap-3 shadow-lg shadow-emerald-500/10 animate-fadeIn">
            <div className="flex items-center gap-2.5">
              <svg className="w-5 h-5 text-emerald-400 shrink-0" viewBox="0 0 20 20" fill="currentColor">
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
          <div className="space-y-6 animate-pulse">
            <div className="rounded-3xl p-8 border border-white/[0.08] bg-slate-900/50 space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-2xl bg-white/[0.08]" />
                <div className="space-y-3 flex-1">
                  <div className="w-32 h-4 bg-white/[0.06] rounded-md" />
                  <div className="w-2/3 h-7 bg-white/[0.08] rounded-md" />
                  <div className="flex gap-2">
                    <div className="w-24 h-6 bg-white/[0.06] rounded-xl" />
                    <div className="w-28 h-6 bg-white/[0.06] rounded-xl" />
                    <div className="w-32 h-6 bg-white/[0.06] rounded-xl" />
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <div className="rounded-3xl p-8 border border-white/[0.08] bg-slate-900/50 h-80" />
              </div>
              <div className="space-y-6">
                <div className="rounded-3xl p-6 border border-white/[0.08] bg-slate-900/50 h-64" />
              </div>
            </div>
          </div>
        ) : error || !job ? (
          /* Error State */
          <div className="rounded-3xl p-12 text-center border border-dashed border-white/[0.1] bg-slate-900/40 space-y-4 max-w-lg mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/10 text-rose-400 border border-rose-500/20 flex items-center justify-center mx-auto">
              <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-white">Job Post Unavailable</h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              {error || 'This job opening could not be found or may have been closed by the recruiter.'}
            </p>
            <Link
              to="/jobs"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-all cursor-pointer shadow-md"
            >
              <span>Back to Job Openings</span>
            </Link>
          </div>
        ) : (
          /* Job Details Content */
          <>
            {/* Top Hero Banner */}
            <div
              className="rounded-3xl p-6 sm:p-8 border border-white/[0.08]"
              style={{
                background: 'linear-gradient(145deg, rgba(99,102,241,0.06), rgba(13,17,23,0.88))',
                backdropFilter: 'blur(20px)',
                boxShadow: '0 20px 50px rgba(0,0,0,0.4)',
              }}
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                <div className="flex items-start gap-5 flex-1 min-w-0">
                  {/* Company Logo / Avatar */}
                  <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-gradient-to-br from-indigo-500/20 via-purple-500/20 to-blue-500/20 border border-white/[0.12] text-indigo-200 flex items-center justify-center font-extrabold text-xl sm:text-2xl shrink-0 overflow-hidden shadow-lg">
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

                  <div className="space-y-2.5 flex-1 min-w-0">
                    {/* Company */}
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="text-sm font-bold text-slate-200">
                        {companyName}
                      </span>

                      {companyIndustry && (
                        <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-white/[0.04] text-slate-400 border border-white/[0.08]">
                          {companyIndustry}
                        </span>
                      )}
                    </div>

                    {/* Job Title */}
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                      {job.title}
                    </h1>

                    {/* Metadata Badges */}
                    <div className="flex items-center gap-2.5 flex-wrap pt-1">
                      {isApplied && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm animate-pulse">
                          <svg className="w-3.5 h-3.5 text-emerald-400" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          <span>Applied</span>
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                        💼 {job.workplaceType}
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-medium bg-white/[0.04] border border-white/[0.08] text-slate-300">
                        📍 {job.location}
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-medium bg-white/[0.04] border border-white/[0.08] text-slate-300">
                        ⏱ {job.employmentType}
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-medium bg-white/[0.04] border border-white/[0.08] text-slate-300">
                        🎯 {job.experienceLevel}
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                        💰 {salaryText}
                      </span>
                      {job.openings > 1 && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold bg-purple-500/10 border border-purple-500/20 text-purple-300">
                          👥 {job.openings} Openings
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Action: Apply Now, Share & Website */}
                <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-3 shrink-0 pt-4 sm:pt-0 border-t sm:border-t-0 border-white/[0.08]">
                  {postedDate && (
                    <span className="text-xs text-slate-400">
                      Posted: <strong>{postedDate}</strong>
                    </span>
                  )}

                  {/* Apply Action in Hero */}
                  {user?.role !== 'recruiter' && (
                    isApplied ? (
                      <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 shadow-md">
                        <svg className="w-4 h-4 text-emerald-400" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        <span>✓ Applied</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={handleApplyClick}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/50 transition-all cursor-pointer transform hover:-translate-y-0.5 active:scale-95"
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
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] hover:border-indigo-500/30 text-xs font-semibold text-slate-300 hover:text-white transition-all cursor-pointer"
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
                        className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 text-xs font-semibold text-indigo-300 hover:text-white transition-all"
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
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column (2 cols): Overview, Description, Skills, Call to Action */}
              <div className="lg:col-span-2 space-y-6">
                {/* Job Description Card */}
                <div
                  className="rounded-3xl p-6 sm:p-8 border border-white/[0.08] space-y-4"
                  style={{
                    background: 'rgba(13,17,23,0.85)',
                    backdropFilter: 'blur(16px)',
                  }}
                >
                  <div className="flex items-center gap-2 pb-3 border-b border-white/[0.06]">
                    <svg className="w-4 h-4 text-indigo-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                    </svg>
                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                      Role Overview & Responsibilities
                    </h2>
                  </div>

                  <div className="text-sm sm:text-base text-slate-300 leading-relaxed whitespace-pre-wrap font-normal">
                    {job.description}
                  </div>
                </div>

                {/* Required Skills Card */}
                {job.skills && job.skills.length > 0 && (
                  <div
                    className="rounded-3xl p-6 sm:p-8 border border-white/[0.08] space-y-4"
                    style={{
                      background: 'rgba(13,17,23,0.85)',
                      backdropFilter: 'blur(16px)',
                    }}
                  >
                    <div className="flex items-center gap-2 pb-3 border-b border-white/[0.06]">
                      <svg className="w-4 h-4 text-purple-400" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.214.33-.403.713-.57 1.116-.334.804-.614 1.768-.84 2.734a31.365 31.365 0 00-.613 3.58 2.64 2.64 0 01-.945-1.067c-.328-.68-.398-1.534-.398-2.654A1 1 0 005.05 6.05 6.981 6.981 0 003 11a7 7 0 1011.95-4.95c-.592-.591-.98-.985-1.348-1.467-.363-.476-.724-1.063-1.207-2.03zM12.12 15.12A3 3 0 017 13s.879.5 2.5.5c0-1 .5-4 1.25-4.5.5 1 .786 1.293 1.371 1.879A2.98 2.98 0 0113 13a2.99 2.99 0 01-.879 2.121z" clipRule="evenodd" />
                      </svg>
                      <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                        Target Skills & Technologies
                      </h2>
                    </div>

                    <div className="flex items-center gap-2.5 flex-wrap">
                      {job.skills.map((skill, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-purple-500/10 text-purple-300 border border-purple-500/25 text-xs font-semibold"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Bottom Call to Action Card */}
                {user?.role !== 'recruiter' && (
                  <div
                    className={`rounded-3xl p-6 sm:p-8 border ${
                      isApplied
                        ? 'border-emerald-500/30 bg-emerald-950/20'
                        : 'border-indigo-500/30 bg-indigo-950/20'
                    } flex flex-col sm:flex-row sm:items-center justify-between gap-4`}
                  >
                    <div>
                      <h3 className="text-base font-bold text-white mb-1">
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
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-emerald-300 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 transition-all cursor-pointer"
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
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-all cursor-pointer shadow-lg shadow-indigo-600/30"
                        >
                          <span>Apply for this Position</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column (1 col): Application Action/Status, Position Summary & Company Info */}
              <div className="space-y-6">
                {/* Application Status / Action Card for Candidates */}
                {user?.role !== 'recruiter' && (
                  <div
                    className={`rounded-3xl p-6 border transition-all ${
                      isApplied
                        ? 'border-emerald-500/35 bg-slate-900/90 shadow-lg shadow-emerald-500/5'
                        : 'border-indigo-500/30 bg-gradient-to-br from-indigo-950/40 via-slate-900/80 to-purple-950/30 shadow-lg shadow-indigo-500/5'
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
                            className="block text-center w-full py-2.5 rounded-xl text-xs font-bold text-emerald-300 hover:text-white bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 transition-all cursor-pointer shadow-sm"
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
                          <h3 className="text-base font-bold text-white">
                            Ready to Apply?
                          </h3>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            Submit your contact details and resume directly to the recruiting team at {companyName}.
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={handleApplyClick}
                          className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-md shadow-indigo-600/30 transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-98"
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

                {/* Recruiter Notice Card if recruiter is viewing */}
                {user?.role === 'recruiter' && (
                  <div className="rounded-3xl p-5 border border-purple-500/30 bg-purple-950/20 text-xs text-purple-200">
                    <p className="font-bold mb-1">Recruiter Preview Mode</p>
                    <p className="text-slate-400">
                      You are logged in with a recruiter account. Candidates see an interactive application form here.
                    </p>
                  </div>
                )}

                {/* Role Highlights Summary Card */}
                <div
                  className="rounded-3xl p-6 border border-white/[0.08] space-y-4"
                  style={{
                    background: 'rgba(13,17,23,0.85)',
                    backdropFilter: 'blur(16px)',
                  }}
                >
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Position Summary
                  </h3>

                  <div className="space-y-3.5 text-xs">
                    <div className="flex items-center justify-between py-2 border-b border-white/[0.05]">
                      <span className="text-slate-400">Workplace Type</span>
                      <span className="font-semibold text-white">{job.workplaceType}</span>
                    </div>

                    <div className="flex items-center justify-between py-2 border-b border-white/[0.05]">
                      <span className="text-slate-400">Location</span>
                      <span className="font-semibold text-white">{job.location}</span>
                    </div>

                    <div className="flex items-center justify-between py-2 border-b border-white/[0.05]">
                      <span className="text-slate-400">Employment Type</span>
                      <span className="font-semibold text-white">{job.employmentType}</span>
                    </div>

                    <div className="flex items-center justify-between py-2 border-b border-white/[0.05]">
                      <span className="text-slate-400">Experience Level</span>
                      <span className="font-semibold text-white">{job.experienceLevel}</span>
                    </div>

                    <div className="flex items-center justify-between py-2 border-b border-white/[0.05]">
                      <span className="text-slate-400">Openings</span>
                      <span className="font-semibold text-white">{job.openings}</span>
                    </div>

                    <div className="flex items-center justify-between py-2 border-b border-white/[0.05]">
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
                  <div
                    className="rounded-3xl p-6 border border-white/[0.08] space-y-4"
                    style={{
                      background: 'rgba(13,17,23,0.85)',
                      backdropFilter: 'blur(16px)',
                    }}
                  >
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      About the Company
                    </h3>

                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white/[0.06] text-white flex items-center justify-center font-bold text-sm shrink-0">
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
                        <h4 className="text-sm font-bold text-white">{companyName}</h4>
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
                        className="inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-xs font-bold text-indigo-300 hover:text-white bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 transition-all cursor-pointer"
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
