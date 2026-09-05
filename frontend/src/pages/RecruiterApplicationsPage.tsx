import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../hooks/useAuth';
import {
  fetchAllRecruiterApplications,
  fetchMyJobPosts,
  updateCandidateApplicationStatus,
  type CandidateApplication,
  type CandidateApplicationStatus,
  type CandidateResumeSummary,
  type JobPost,
} from '../api/jobPostApi';

const STATUS_CONFIG: Record<
  CandidateApplicationStatus,
  { label: string; badge: string; bg: string; text: string }
> = {
  pending: {
    label: 'Pending Review',
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    bg: 'bg-amber-500/10',
    text: 'text-amber-300',
  },
  reviewed: {
    label: 'Reviewed',
    badge: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
    bg: 'bg-blue-500/10',
    text: 'text-blue-300',
  },
  shortlisted: {
    label: 'Shortlisted',
    badge: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
    bg: 'bg-purple-500/10',
    text: 'text-purple-300',
  },
  accepted: {
    label: 'Offer Accepted',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    bg: 'bg-emerald-500/10',
    text: 'text-emerald-300',
  },
  rejected: {
    label: 'Not Selected',
    badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    bg: 'bg-rose-500/10',
    text: 'text-rose-300',
  },
};

export default function RecruiterApplicationsPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  // Selected job filter from URL or state
  const initialJobId = searchParams.get('jobPostId') || '';
  const [selectedJobId, setSelectedJobId] = useState<string>(initialJobId);

  const [applications, setApplications] = useState<CandidateApplication[]>([]);
  const [jobs, setJobs] = useState<JobPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [statusFilter, setStatusFilter] = useState<'all' | CandidateApplicationStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

  // Candidate Profile & Resume Inspection Modal state
  const [inspectingApp, setInspectingApp] = useState<CandidateApplication | null>(null);
  const [inspectTab, setInspectTab] = useState<'profile' | 'resume'>('profile');

  // Sorting and modal notes state
  const [sortBy, setSortBy] = useState<'newest' | 'match'>('newest');
  const [modalNotes, setModalNotes] = useState('');
  const [modalInterviewDate, setModalInterviewDate] = useState('');
  const [savingDetails, setSavingDetails] = useState(false);

  // Helper to open inspector with initialized modal state
  const openInspector = (app: CandidateApplication, tab: 'profile' | 'resume' = 'profile') => {
    setInspectingApp(app);
    setInspectTab(tab);
    setModalNotes(app.recruiterNotes || '');
    setModalInterviewDate(
      app.interviewDate ? new Date(app.interviewDate).toISOString().slice(0, 16) : ''
    );
  };

  // Helper: compute candidate skills match against target job post
  const getSkillsMatch = (app: CandidateApplication) => {
    const job =
      typeof app.jobPostId === 'object' && app.jobPostId !== null
        ? (app.jobPostId as JobPost)
        : null;
    const requiredSkills = job?.skills || [];
    if (requiredSkills.length === 0) return null;

    const candidateSkills: string[] = [
      ...(app.candidateProfile?.skills || []),
      ...(app.candidateResume?.skills || []),
    ].map((s) => s.toLowerCase().trim());

    const uniqueCandidateSkills = Array.from(new Set(candidateSkills));

    const matched = requiredSkills.filter((req) =>
      uniqueCandidateSkills.some(
        (c) => c.includes(req.toLowerCase()) || req.toLowerCase().includes(c)
      )
    );

    const percentage = Math.round((matched.length / requiredSkills.length) * 100);
    return {
      percentage,
      matchedCount: matched.length,
      totalCount: requiredSkills.length,
      matchedSkills: matched,
      missingSkills: requiredSkills.filter((req) => !matched.includes(req)),
    };
  };

  // Helper: print / download resume as PDF
  const handlePrintResume = (resume: CandidateResumeSummary, name: string) => {
    const printWin = window.open('', '_blank', 'width=850,height=900');
    if (!printWin) return;
    printWin.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>${name} - Resume</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #1e293b; padding: 40px; line-height: 1.6; }
          h1 { font-size: 26px; margin: 0 0 4px; color: #0f172a; }
          h2 { font-size: 14px; border-bottom: 2px solid #6366f1; padding-bottom: 4px; margin-top: 22px; margin-bottom: 10px; text-transform: uppercase; letter-spacing: 0.05em; color: #4338ca; }
          .contact { font-size: 13px; color: #64748b; margin-bottom: 16px; }
          .item { margin-bottom: 14px; }
          .item-head { display: flex; justify-content: space-between; font-weight: 700; font-size: 14px; color: #0f172a; }
          .item-sub { color: #4f46e5; font-size: 13px; font-weight: 600; }
          .desc { font-size: 12.5px; color: #334155; margin-top: 4px; white-space: pre-line; }
          .pills { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }
          .pill { background: #e0e7ff; color: #3730a3; padding: 3px 8px; border-radius: 6px; font-size: 11.5px; font-weight: 600; }
          @media print { body { padding: 20px; } }
        </style>
      </head>
      <body>
        <h1>${name}</h1>
        <div class="contact">
          ${resume.personalDetails?.email ? `Email: ${resume.personalDetails.email}` : ''}
          ${resume.personalDetails?.phone ? ` | Phone: ${resume.personalDetails.phone}` : ''}
          ${resume.personalDetails?.linkedin ? ` | LinkedIn: ${resume.personalDetails.linkedin}` : ''}
        </div>
        ${resume.professionalSummary ? `<h2>Professional Summary</h2><p class="desc">${resume.professionalSummary}</p>` : ''}
        ${resume.experience && resume.experience.length ? `<h2>Experience</h2>${resume.experience.map((e: { role: string; company: string; startDate?: string; endDate?: string; description?: string }) => `
          <div class="item">
            <div class="item-head"><span>${e.role}</span><span>${e.startDate || ''} ${e.endDate ? `– ${e.endDate}` : ''}</span></div>
            <div class="item-sub">${e.company}</div>
            ${e.description ? `<div class="desc">${e.description}</div>` : ''}
          </div>
        `).join('')}` : ''}
        ${resume.education && resume.education.length ? `<h2>Education</h2>${resume.education.map((ed: { degree: string; institution: string; year?: string }) => `
          <div class="item">
            <div class="item-head"><span>${ed.degree}</span><span>${ed.year || ''}</span></div>
            <div class="item-sub">${ed.institution}</div>
          </div>
        `).join('')}` : ''}
        ${resume.projects && resume.projects.length ? `<h2>Featured Projects</h2>${resume.projects.map((p: { name: string; techStack?: string; description?: string }) => `
          <div class="item">
            <div class="item-head"><span>${p.name}</span></div>
            ${p.techStack ? `<div class="item-sub">Tech: ${p.techStack}</div>` : ''}
            ${p.description ? `<div class="desc">${p.description}</div>` : ''}
          </div>
        `).join('')}` : ''}
        ${resume.skills && resume.skills.length ? `<h2>Skills</h2><div class="pills">${resume.skills.map((s: string) => `<span class="pill">${s}</span>`).join('')}</div>` : ''}
      </body>
      </html>
    `);
    printWin.document.close();
    printWin.focus();
    setTimeout(() => {
      printWin.print();
    }, 300);
  };

  // Sync state if URL changes
  useEffect(() => {
    const fromUrl = searchParams.get('jobPostId') || '';
    setSelectedJobId(fromUrl);
  }, [searchParams]);

  // Load recruiter's job postings for the filter dropdown
  const loadJobPosts = useCallback(async () => {
    try {
      const data = await fetchMyJobPosts();
      setJobs(data || []);
    } catch (err) {
      console.error('Failed to load job posts for selector:', err);
    }
  }, []);

  // Load candidate applications
  const loadApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchAllRecruiterApplications({
        jobPostId: selectedJobId || undefined,
      });
      setApplications(data || []);
    } catch (err) {
      console.error('Failed to load candidate applications:', err);
      setError(err instanceof Error ? err.message : 'Failed to load applications');
    } finally {
      setLoading(false);
    }
  }, [selectedJobId]);

  useEffect(() => {
    void loadJobPosts();
  }, [loadJobPosts]);

  useEffect(() => {
    void loadApplications();
  }, [loadApplications]);

  const handleJobSelectChange = (newJobId: string) => {
    setSelectedJobId(newJobId);
    if (newJobId) {
      setSearchParams({ jobPostId: newJobId });
    } else {
      setSearchParams({});
    }
  };

  const handleStatusChange = async (
    applicationId: string,
    candidateName: string,
    newStatus: CandidateApplicationStatus,
    customNotes?: string,
    customInterviewDate?: string | null
  ) => {
    try {
      setUpdatingId(applicationId);
      const updated = await updateCandidateApplicationStatus(
        applicationId,
        newStatus,
        customNotes !== undefined ? customNotes : modalNotes,
        customInterviewDate !== undefined ? customInterviewDate : modalInterviewDate || null
      );
      setApplications((prev) =>
        prev.map((app) => (app._id === applicationId ? { ...app, ...updated } : app))
      );
      setInspectingApp((prev) =>
        prev && prev._id === applicationId ? { ...prev, ...updated } : prev
      );
      setFeedback(`✓ Updated status for ${candidateName} to "${STATUS_CONFIG[newStatus].label}"`);
      setTimeout(() => setFeedback(null), 4000);
    } catch (err) {
      console.error('Failed to update status:', err);
      alert(err instanceof Error ? err.message : 'Failed to update application status');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSaveInterviewAndNotes = async () => {
    if (!inspectingApp) return;
    try {
      setSavingDetails(true);
      const updated = await updateCandidateApplicationStatus(
        inspectingApp._id,
        inspectingApp.status,
        modalNotes,
        modalInterviewDate || null
      );
      setApplications((prev) =>
        prev.map((app) => (app._id === inspectingApp._id ? { ...app, ...updated } : app))
      );
      setInspectingApp((prev) =>
        prev ? { ...prev, ...updated } : null
      );
      setFeedback('✓ Saved recruiter notes & interview date');
      setTimeout(() => setFeedback(null), 3000);
    } catch (err) {
      console.error('Failed to save recruiter details:', err);
      alert(err instanceof Error ? err.message : 'Failed to save recruiter details');
    } finally {
      setSavingDetails(false);
    }
  };

  const handleCopyEmail = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(email);
      setTimeout(() => setCopiedEmail(null), 2000);
    } catch {
      // ignore
    }
  };

  // Status counts based on current job selection
  const counts: Record<string, number> = { all: applications.length };
  applications.forEach((a) => {
    counts[a.status] = (counts[a.status] || 0) + 1;
  });

  // Filtered applications
  const filteredApps = applications.filter((app) => {
    if (statusFilter !== 'all' && app.status !== statusFilter) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const userObj = typeof app.userId === 'object' && app.userId !== null ? app.userId : null;
      const matchName = userObj?.name.toLowerCase().includes(q) || false;
      const matchEmail = userObj?.email.toLowerCase().includes(q) || false;
      const jobTitle =
        typeof app.jobPostId === 'object' && app.jobPostId !== null
          ? (app.jobPostId as JobPost).title?.toLowerCase()
          : '';
      const matchJob = jobTitle?.includes(q);

      if (!matchName && !matchEmail && !matchJob) return false;
    }

    return true;
  });

  const sortedApps = [...filteredApps].sort((a, b) => {
    if (sortBy === 'match') {
      const matchA = getSkillsMatch(a)?.percentage ?? -1;
      const matchB = getSkillsMatch(b)?.percentage ?? -1;
      return matchB - matchA;
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const selectedJob = jobs.find((j) => j._id === selectedJobId);

  return (
    <div
      className="min-h-screen relative text-slate-100"
      style={{
        background:
          'radial-gradient(ellipse 80% 40% at 50% -20%, rgba(168,85,247,0.12) 0%, transparent 60%), #030712',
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

      {/* Top Navbar */}
      <Navbar
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Candidate Applications' },
          ...(selectedJob ? [{ label: selectedJob.title }] : []),
        ]}
        roleBadge={`Recruiter ${user?.company?.companyName ? `• ${user.company.companyName}` : ''}`}
      >
        <Link
          to="/dashboard"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-purple-500/30 text-xs font-semibold text-slate-300 hover:text-white transition-all cursor-pointer"
        >
          <svg className="w-3.5 h-3.5 text-slate-400" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
          </svg>
          <span>Dashboard</span>
        </Link>
      </Navbar>

      {/* Main Content Area */}
      <main className="max-w-[1180px] mx-auto px-6 py-8 relative z-10 space-y-6">
        {/* Feedback Alert Banner */}
        {feedback && (
          <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 text-xs font-semibold flex items-center justify-between gap-3 shadow-lg shadow-emerald-500/10 animate-fadeIn">
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 text-emerald-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>{feedback}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="text-slate-400 hover:text-white font-bold cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* Top Header Card */}
        <div
          className="rounded-3xl p-6 sm:p-8 border border-white/[0.08]"
          style={{
            background: 'linear-gradient(145deg, rgba(168,85,247,0.06), rgba(13,17,23,0.85))',
            backdropFilter: 'blur(20px)',
            boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
          }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 pb-6 border-b border-white/[0.08]">
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-purple-500/15 text-purple-400 border border-purple-500/25 flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  Candidate Applications
                </h1>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  {applications.length} {applications.length === 1 ? 'Applicant' : 'Applicants'}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Review candidate profiles, filter by job posting, and update hiring stages.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => void loadApplications()}
                disabled={loading}
                className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-semibold text-slate-300 hover:text-white transition-all cursor-pointer disabled:opacity-50"
              >
                <svg
                  className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-purple-400' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span>Refresh</span>
              </button>

              <Link
                to="/dashboard"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 transition-all shadow-lg shadow-purple-600/25 cursor-pointer"
              >
                <span>Manage Job Posts</span>
              </Link>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-6">
            <div className="rounded-2xl p-3.5 bg-slate-900/60 border border-white/[0.06]">
              <span className="text-[0.68rem] text-slate-400 font-medium uppercase">Total</span>
              <p className="text-xl font-bold text-white mt-0.5">{applications.length}</p>
            </div>
            <div className="rounded-2xl p-3.5 bg-slate-900/60 border border-white/[0.06]">
              <span className="text-[0.68rem] text-amber-400 font-medium uppercase">Pending</span>
              <p className="text-xl font-bold text-amber-300 mt-0.5">{counts.pending || 0}</p>
            </div>
            <div className="rounded-2xl p-3.5 bg-slate-900/60 border border-white/[0.06]">
              <span className="text-[0.68rem] text-blue-400 font-medium uppercase">Reviewed</span>
              <p className="text-xl font-bold text-blue-300 mt-0.5">{counts.reviewed || 0}</p>
            </div>
            <div className="rounded-2xl p-3.5 bg-slate-900/60 border border-white/[0.06]">
              <span className="text-[0.68rem] text-purple-400 font-medium uppercase">Shortlisted</span>
              <p className="text-xl font-bold text-purple-300 mt-0.5">{counts.shortlisted || 0}</p>
            </div>
            <div className="rounded-2xl p-3.5 bg-slate-900/60 border border-white/[0.06]">
              <span className="text-[0.68rem] text-emerald-400 font-medium uppercase">Accepted</span>
              <p className="text-xl font-bold text-emerald-300 mt-0.5">{counts.accepted || 0}</p>
            </div>
          </div>
        </div>

        {/* Filter Controls Row */}
        <div
          className="rounded-2xl p-4 sm:p-5 border border-white/[0.08] space-y-4"
          style={{
            background: 'rgba(13,17,23,0.85)',
            backdropFilter: 'blur(16px)',
          }}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Job Posting Selector Dropdown */}
            <div className="flex items-center gap-2 flex-1 max-w-md">
              <label className="text-xs font-semibold text-slate-400 whitespace-nowrap">
                Job Post:
              </label>
              <select
                value={selectedJobId}
                onChange={(e) => handleJobSelectChange(e.target.value)}
                className="w-full bg-slate-900/90 border border-white/[0.1] focus:border-purple-500/50 rounded-xl px-3 py-2 text-xs text-white outline-none cursor-pointer transition-all"
              >
                <option value="">All Job Posts ({jobs.length} total)</option>
                {jobs.map((j) => (
                  <option key={j._id} value={j._id}>
                    {j.title} ({j.applicantCount || 0} applicants)
                  </option>
                ))}
              </select>
            </div>

            {/* Candidate Search & Sort Row */}
            <div className="flex items-center gap-2.5">
              <div className="relative min-w-[240px]">
                <svg
                  className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                </svg>
                <input
                  type="text"
                  placeholder="Search name or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-900/90 border border-white/[0.1] focus:border-purple-500/50 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 outline-none transition-all"
                />
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <label className="text-[0.72rem] font-semibold text-slate-400 whitespace-nowrap">
                  Sort:
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'newest' | 'match')}
                  className="bg-slate-900 border border-white/[0.12] rounded-xl px-2.5 py-2 text-xs font-semibold text-white outline-none cursor-pointer hover:border-purple-500/50 transition-all"
                >
                  <option value="newest">Newest First</option>
                  <option value="match">Highest Match %</option>
                </select>
              </div>
            </div>
          </div>

          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-white/[0.06] custom-scrollbar">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                statusFilter === 'all'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                  : 'bg-white/[0.04] hover:bg-white/[0.08] text-slate-400 hover:text-slate-200'
              }`}
            >
              All ({counts.all || applications.length})
            </button>

            {(['pending', 'reviewed', 'shortlisted', 'accepted', 'rejected'] as CandidateApplicationStatus[]).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    statusFilter === st
                      ? 'bg-white/[0.12] text-white border border-white/[0.2]'
                      : 'bg-white/[0.03] hover:bg-white/[0.07] text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  <span>{STATUS_CONFIG[st].label}</span>
                  {counts[st] !== undefined && counts[st] > 0 && (
                    <span className="ml-1.5 text-[0.65rem] px-1.5 py-0.2 rounded-full bg-white/[0.1] text-slate-300">
                      {counts[st]}
                    </span>
                  )}
                </button>
              )
            )}
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs font-medium flex items-center justify-between gap-3">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => void loadApplications()}
              className="px-3 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 font-semibold cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Applications List */}
        {loading ? (
          <div className="py-20 text-center flex flex-col items-center justify-center gap-3 text-slate-400 text-xs">
            <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
            <span>Loading candidate applications…</span>
          </div>
        ) : filteredApps.length === 0 ? (
          <div className="py-16 text-center rounded-3xl border border-dashed border-white/[0.08] p-8 bg-white/[0.01]">
            <div className="w-14 h-14 rounded-2xl bg-white/[0.03] text-slate-500 flex items-center justify-center mx-auto mb-3">
              <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <h3 className="text-base font-bold text-slate-200 mb-1">
              {applications.length === 0
                ? 'No Applications Received Yet'
                : 'No Matching Applications Found'}
            </h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed mb-4">
              {applications.length === 0
                ? selectedJobId
                  ? 'No candidates have applied for this specific job opening yet.'
                  : 'Candidate applications for all your job openings will be organized here.'
                : 'Try clearing your search query or switching to another hiring stage.'}
            </p>
            {selectedJobId && (
              <button
                type="button"
                onClick={() => handleJobSelectChange('')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-purple-300 hover:text-white bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 transition-all cursor-pointer"
              >
                <span>View All Job Applications</span>
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3.5">
            {sortedApps.map((app) => {
              const userObj =
                typeof app.userId === 'object' && app.userId !== null ? app.userId : null;
              const candidateName = userObj?.name || 'Applicant';
              const candidateEmail = userObj?.email || '';

              const appJob =
                typeof app.jobPostId === 'object' && app.jobPostId !== null
                  ? (app.jobPostId as JobPost)
                  : null;

              const cfg = STATUS_CONFIG[app.status] || STATUS_CONFIG.pending;
              const isUpdating = updatingId === app._id;
              const skillsMatch = getSkillsMatch(app);

              return (
                <div
                  key={app._id}
                  className="rounded-2xl border border-white/[0.08] hover:border-purple-500/30 transition-all p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  style={{
                    background: 'linear-gradient(145deg, rgba(168,85,247,0.02), rgba(15,23,42,0.85))',
                    backdropFilter: 'blur(16px)',
                  }}
                >
                  {/* Candidate Info */}
                  <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-purple-500/20 via-indigo-500/20 to-blue-500/20 border border-white/[0.1] text-purple-200 flex items-center justify-center font-bold text-sm uppercase shrink-0 shadow-sm">
                      {candidateName.slice(0, 2)}
                    </div>

                    <div className="min-w-0 space-y-1.5 flex-1">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h3 className="text-base font-bold text-white tracking-tight truncate">
                          {candidateName}
                        </h3>

                        <span
                          className={`text-[0.68rem] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${cfg.badge}`}
                        >
                          {cfg.label}
                        </span>

                        {skillsMatch && (
                          <span
                            className={`text-[0.68rem] font-bold px-2 py-0.5 rounded-full border inline-flex items-center gap-1 ${
                              skillsMatch.percentage >= 75
                                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                : skillsMatch.percentage >= 40
                                ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                                : 'bg-slate-800 text-slate-400 border-white/10'
                            }`}
                            title={`Matched skills: ${skillsMatch.matchedSkills.join(', ') || 'None'}`}
                          >
                            <span>🎯</span>
                            <span>{skillsMatch.percentage}% Match</span>
                          </span>
                        )}

                        {app.candidateResume && (
                          <span className="text-[0.68rem] font-medium px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 inline-flex items-center gap-1">
                            <span>📄</span>
                            <span>Resume</span>
                          </span>
                        )}

                        {app.interviewDate && (
                          <span className="text-[0.68rem] font-semibold px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-200 border border-purple-500/30 inline-flex items-center gap-1">
                            <span>📅</span>
                            <span>Interview: {new Date(app.interviewDate).toLocaleDateString()}</span>
                          </span>
                        )}

                        {app.recruiterNotes && (
                          <span
                            className="text-[0.68rem] font-medium px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 inline-flex items-center gap-1"
                            title={app.recruiterNotes}
                          >
                            <span>📝</span>
                            <span>Notes</span>
                          </span>
                        )}
                      </div>

                      {app.candidateProfile?.headline && (
                        <p className="text-xs text-purple-300/90 font-medium line-clamp-1">
                          {app.candidateProfile.headline}
                        </p>
                      )}

                      <div className="flex items-center gap-3 text-xs text-slate-400 flex-wrap">
                        {/* Email with copy button */}
                        <div className="flex items-center gap-1.5 text-slate-300">
                          <svg className="w-3.5 h-3.5 text-slate-400" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                            <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                          </svg>
                          <a
                            href={`mailto:${candidateEmail}`}
                            className="hover:text-purple-300 transition-colors"
                          >
                            {candidateEmail}
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCopyEmail(candidateEmail)}
                            className="text-slate-500 hover:text-slate-300 cursor-pointer ml-1 text-[0.7rem]"
                            title="Copy email address"
                          >
                            {copiedEmail === candidateEmail ? '✓ Copied' : 'Copy'}
                          </button>
                        </div>

                        {/* Associated Job Post */}
                        {appJob && (
                          <>
                            <span>•</span>
                            <Link
                              to={`/jobs/${appJob._id}`}
                              className="text-indigo-300 hover:text-indigo-200 font-semibold hover:underline inline-flex items-center gap-1"
                              title="View job post details"
                            >
                              <span>💼 {appJob.title}</span>
                              <svg className="w-3 h-3 text-indigo-400" viewBox="0 0 20 20" fill="currentColor">
                                <path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z" />
                              </svg>
                            </Link>
                          </>
                        )}

                        <span>•</span>
                        <span className="text-slate-500 text-[0.72rem]">
                          Applied {new Date(app.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                      </div>

                      {/* Profile details & preview badges */}
                      {((app.candidateProfile?.skills && app.candidateProfile.skills.length > 0) ||
                        app.candidateProfile?.yearsOfExperience !== undefined ||
                        app.candidateProfile?.location) && (
                        <div className="flex items-center gap-1.5 flex-wrap pt-1">
                          {app.candidateProfile?.yearsOfExperience !== undefined && (
                            <span className="text-[0.68rem] font-medium px-2 py-0.5 rounded-md bg-slate-800/80 text-slate-300 border border-white/5">
                              ⏳ {app.candidateProfile.yearsOfExperience} yrs exp
                            </span>
                          )}
                          {app.candidateProfile?.location && (
                            <span className="text-[0.68rem] font-medium px-2 py-0.5 rounded-md bg-slate-800/80 text-slate-300 border border-white/5">
                              📍 {app.candidateProfile.location}
                            </span>
                          )}
                          {app.candidateProfile?.skills?.slice(0, 3).map((skill, sIdx) => (
                            <span
                              key={sIdx}
                              className="text-[0.68rem] font-medium px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-300 border border-purple-500/20"
                            >
                              {skill}
                            </span>
                          ))}
                          {(app.candidateProfile?.skills?.length || 0) > 3 && (
                            <span className="text-[0.68rem] text-slate-500">
                              +{(app.candidateProfile?.skills?.length || 0) - 3} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions: View Profile & Stage Selector */}
                  <div className="flex items-center gap-3 shrink-0 self-end lg:self-center pt-3 lg:pt-0 border-t lg:border-t-0 border-white/[0.06] flex-wrap justify-end">
                    <button
                      type="button"
                      onClick={() => openInspector(app, 'profile')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-purple-300 hover:text-white bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 transition-all cursor-pointer shadow-sm hover:scale-[1.02]"
                    >
                      <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                        <path
                          fillRule="evenodd"
                          d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span>View Profile & Resume</span>
                    </button>

                    <div className="flex items-center gap-2">
                      <label className="text-[0.72rem] font-semibold text-slate-400">
                        Stage:
                      </label>
                      <div className="relative">
                        <select
                          value={app.status}
                          disabled={isUpdating}
                          onChange={(e) =>
                            handleStatusChange(
                              app._id,
                              candidateName,
                              e.target.value as CandidateApplicationStatus
                            )
                          }
                          className="bg-slate-900 border border-white/[0.12] hover:border-purple-500/50 rounded-xl px-3 py-1.5 text-xs font-semibold text-white outline-none cursor-pointer disabled:opacity-50 transition-all pr-8"
                        >
                          <option value="pending">Pending Review</option>
                          <option value="reviewed">Reviewed</option>
                          <option value="shortlisted">Shortlisted</option>
                          <option value="accepted">Accepted / Offer</option>
                          <option value="rejected">Rejected</option>
                        </select>
                        {isUpdating && (
                          <div className="absolute right-2 top-1/2 -translate-y-1/2">
                            <div className="w-3.5 h-3.5 border-2 border-purple-400 border-t-transparent rounded-full animate-spin" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* ─── Candidate Profile & Resume Inspection Modal ─── */}
      {inspectingApp && (() => {
        const modalUserObj =
          typeof inspectingApp.userId === 'object' && inspectingApp.userId !== null
            ? inspectingApp.userId
            : null;
        const candidateName = modalUserObj?.name || 'Applicant';
        const candidateEmail = modalUserObj?.email || '';
        const modalJob =
          typeof inspectingApp.jobPostId === 'object' && inspectingApp.jobPostId !== null
            ? (inspectingApp.jobPostId as JobPost)
            : null;
        const cfg = STATUS_CONFIG[inspectingApp.status] || STATUS_CONFIG.pending;
        const profile = inspectingApp.candidateProfile;
        const resume = inspectingApp.candidateResume;
        const isModalUpdating = updatingId === inspectingApp._id;

        return (
          <div
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
            onClick={() => setInspectingApp(null)}
          >
            <div
              className="relative w-full max-w-3xl max-h-[90vh] bg-slate-900 border border-white/10 rounded-3xl shadow-2xl flex flex-col overflow-hidden text-slate-200"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Top Bar */}
              <div className="px-6 py-5 border-b border-white/[0.08] bg-slate-900/90 flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500/20 via-indigo-500/20 to-blue-500/20 border border-white/[0.1] text-purple-200 flex items-center justify-center font-bold text-base uppercase shrink-0 shadow-sm">
                    {candidateName.slice(0, 2)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h2 className="text-lg font-bold text-white tracking-tight">
                        {candidateName}
                      </h2>
                      <span
                        className={`text-[0.68rem] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${cfg.badge}`}
                      >
                        {cfg.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5 flex-wrap">
                      <a href={`mailto:${candidateEmail}`} className="hover:text-purple-300">
                        {candidateEmail}
                      </a>
                      {modalJob && (
                        <>
                          <span>•</span>
                          <span className="text-indigo-300 font-medium">
                            Applying for: {modalJob.title}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setInspectingApp(null)}
                  className="w-8 h-8 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-all cursor-pointer shrink-0"
                  aria-label="Close modal"
                >
                  ✕
                </button>
              </div>

              {/* Tab Navigation */}
              <div className="flex items-center px-6 border-b border-white/[0.08] bg-slate-950/40 gap-6">
                <button
                  type="button"
                  onClick={() => setInspectTab('profile')}
                  className={`py-3 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
                    inspectTab === 'profile'
                      ? 'border-purple-400 text-purple-300'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                    <path
                      fillRule="evenodd"
                      d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span>Candidate Profile</span>
                  {profile && (
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setInspectTab('resume')}
                  className={`py-3 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
                    inspectTab === 'resume'
                      ? 'border-purple-400 text-purple-300'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                    <path
                      fillRule="evenodd"
                      d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span>JobLens Resume</span>
                  {resume && (
                    <span className="text-[0.62rem] font-bold px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      Available
                    </span>
                  )}
                </button>

                {inspectTab === 'resume' && resume && (
                  <button
                    type="button"
                    onClick={() => handlePrintResume(resume, candidateName)}
                    className="ml-auto my-auto text-xs font-semibold px-3 py-1.5 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 text-purple-300 border border-purple-500/30 flex items-center gap-1.5 cursor-pointer transition-all shadow-sm"
                    title="Print or Save Resume as PDF"
                  >
                    <span>🖨️</span>
                    <span>Print / Save PDF</span>
                  </button>
                )}
              </div>

              {/* Recruiter Evaluation & Scheduling Box */}
              <div className="mx-6 mt-4 p-4 rounded-2xl bg-purple-950/20 border border-purple-500/25 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <h4 className="text-xs font-bold text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
                    <span>📝</span>
                    <span>Recruiter Notes & Interview Scheduling</span>
                  </h4>
                  <button
                    type="button"
                    disabled={savingDetails}
                    onClick={handleSaveInterviewAndNotes}
                    className="text-xs font-bold px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white cursor-pointer disabled:opacity-50 transition-all shadow-md shadow-purple-600/30"
                  >
                    {savingDetails ? 'Saving…' : 'Save Notes & Schedule'}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[0.68rem] font-semibold text-slate-400 block mb-1">
                      Interview Date & Time:
                    </label>
                    <input
                      type="datetime-local"
                      value={modalInterviewDate}
                      onChange={(e) => setModalInterviewDate(e.target.value)}
                      className="w-full bg-slate-900 border border-white/[0.1] rounded-xl px-2.5 py-1.5 text-xs text-white outline-none focus:border-purple-500 transition-all"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-[0.68rem] font-semibold text-slate-400 block mb-1">
                      Private Recruiter Notes:
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Add private evaluation notes (e.g., strong backend skills, follow up on MongoDB)..."
                      value={modalNotes}
                      onChange={(e) => setModalNotes(e.target.value)}
                      className="w-full bg-slate-900 border border-white/[0.1] rounded-xl px-2.5 py-1.5 text-xs text-white placeholder-slate-500 outline-none focus:border-purple-500 transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* Scrollable Content Body */}
              <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm">
                {inspectTab === 'profile' ? (
                  profile ? (
                    <div className="space-y-6">
                      {/* Headline & Bio */}
                      {(profile.headline || profile.bio) && (
                        <div className="space-y-2 rounded-2xl bg-white/[0.02] border border-white/[0.06] p-4">
                          {profile.headline && (
                            <h4 className="text-sm font-semibold text-purple-300">
                              {profile.headline}
                            </h4>
                          )}
                          {profile.bio && (
                            <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
                              {profile.bio}
                            </p>
                          )}
                        </div>
                      )}

                      {/* Overview Metrics Grid */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        <div className="rounded-xl bg-slate-800/40 border border-white/[0.05] p-3">
                          <span className="text-[0.68rem] text-slate-400 uppercase tracking-wider block">
                            Experience
                          </span>
                          <span className="text-xs font-semibold text-white mt-0.5 block">
                            {profile.yearsOfExperience !== undefined
                              ? `${profile.yearsOfExperience} Years`
                              : 'Not specified'}
                          </span>
                        </div>

                        <div className="rounded-xl bg-slate-800/40 border border-white/[0.05] p-3">
                          <span className="text-[0.68rem] text-slate-400 uppercase tracking-wider block">
                            Location
                          </span>
                          <span className="text-xs font-semibold text-white mt-0.5 block">
                            {profile.location || 'Not specified'}
                          </span>
                        </div>

                        <div className="rounded-xl bg-slate-800/40 border border-white/[0.05] p-3">
                          <span className="text-[0.68rem] text-slate-400 uppercase tracking-wider block">
                            Notice Period
                          </span>
                          <span className="text-xs font-semibold text-white mt-0.5 block">
                            {profile.noticePeriod || 'Not specified'}
                          </span>
                        </div>

                        <div className="rounded-xl bg-slate-800/40 border border-white/[0.05] p-3">
                          <span className="text-[0.68rem] text-slate-400 uppercase tracking-wider block">
                            Expected Salary
                          </span>
                          <span className="text-xs font-semibold text-white mt-0.5 block">
                            {profile.expectedSalary || 'Not specified'}
                          </span>
                        </div>

                        <div className="rounded-xl bg-slate-800/40 border border-white/[0.05] p-3">
                          <span className="text-[0.68rem] text-slate-400 uppercase tracking-wider block">
                            Current Role
                          </span>
                          <span className="text-xs font-semibold text-white mt-0.5 block truncate">
                            {profile.currentRole || 'Not specified'}
                          </span>
                        </div>

                        <div className="rounded-xl bg-slate-800/40 border border-white/[0.05] p-3">
                          <span className="text-[0.68rem] text-slate-400 uppercase tracking-wider block">
                            Current Company
                          </span>
                          <span className="text-xs font-semibold text-white mt-0.5 block truncate">
                            {profile.currentCompany || 'Not specified'}
                          </span>
                        </div>
                      </div>

                      {/* Skills */}
                      {profile.skills && profile.skills.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                            Skills & Proficiencies
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {profile.skills.map((skill, idx) => (
                              <span
                                key={idx}
                                className="text-xs px-2.5 py-1 rounded-xl bg-purple-500/10 text-purple-300 border border-purple-500/20 font-medium"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Social & Portfolio Links */}
                      {profile.socialLinks && profile.socialLinks.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                            Portfolio & Social Presence
                          </h4>
                          <div className="flex flex-wrap gap-2.5">
                            {profile.socialLinks.map((link, idx) => (
                              <a
                                key={idx}
                                href={link.url.startsWith('http') ? link.url : `https://${link.url}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-white/[0.08] text-xs font-medium text-slate-200 hover:text-white transition-all"
                              >
                                <span>🔗</span>
                                <span className="capitalize">{link.platform}</span>
                                <svg className="w-3 h-3 text-slate-400" viewBox="0 0 20 20" fill="currentColor">
                                  <path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z" />
                                </svg>
                              </a>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Education from profile */}
                      {profile.education && (
                        <div className="space-y-1.5">
                          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                            Education
                          </h4>
                          <p className="text-xs text-slate-300 bg-slate-800/40 p-3 rounded-xl border border-white/[0.05]">
                            {profile.education}
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-12 space-y-2">
                      <div className="w-12 h-12 rounded-2xl bg-white/[0.03] border border-white/[0.08] mx-auto flex items-center justify-center text-xl">
                        👤
                      </div>
                      <h4 className="text-sm font-semibold text-white">No Profile Details Found</h4>
                      <p className="text-xs text-slate-400 max-w-sm mx-auto">
                        This candidate applied directly with their account credentials and has not filled out a detailed user profile yet.
                      </p>
                    </div>
                  )
                ) : (
                  resume ? (
                    <div className="space-y-6">
                      {/* Professional Summary */}
                      {resume.professionalSummary && (
                        <div className="space-y-1.5 rounded-2xl bg-white/[0.02] border border-white/[0.06] p-4">
                          <h4 className="text-xs font-bold text-purple-300 uppercase tracking-wider">
                            Professional Summary
                          </h4>
                          <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
                            {resume.professionalSummary}
                          </p>
                        </div>
                      )}

                      {/* Work Experience */}
                      {resume.experience && resume.experience.length > 0 && (
                        <div className="space-y-3">
                          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                            Work Experience ({resume.experience.length})
                          </h4>
                          <div className="space-y-2.5">
                            {resume.experience.map((exp, idx) => (
                              <div
                                key={idx}
                                className="rounded-xl bg-slate-800/40 border border-white/[0.06] p-3.5 space-y-1"
                              >
                                <div className="flex items-center justify-between gap-2 flex-wrap">
                                  <h5 className="text-xs font-bold text-white">{exp.role}</h5>
                                  <span className="text-[0.7rem] text-slate-400">
                                    {exp.startDate || ''} {exp.endDate ? `– ${exp.endDate}` : ''}
                                  </span>
                                </div>
                                <p className="text-xs text-purple-300 font-medium">{exp.company}</p>
                                {exp.description && (
                                  <p className="text-xs text-slate-400 leading-relaxed whitespace-pre-wrap pt-1">
                                    {exp.description}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Education */}
                      {resume.education && resume.education.length > 0 && (
                        <div className="space-y-3">
                          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                            Education
                          </h4>
                          <div className="space-y-2.5">
                            {resume.education.map((edu, idx) => (
                              <div
                                key={idx}
                                className="rounded-xl bg-slate-800/40 border border-white/[0.06] p-3.5 space-y-0.5"
                              >
                                <div className="flex items-center justify-between gap-2 flex-wrap">
                                  <h5 className="text-xs font-bold text-white">{edu.degree}</h5>
                                  {edu.year && (
                                    <span className="text-[0.7rem] text-slate-400">{edu.year}</span>
                                  )}
                                </div>
                                <p className="text-xs text-purple-300">{edu.institution}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Projects */}
                      {resume.projects && resume.projects.length > 0 && (
                        <div className="space-y-3">
                          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                            Featured Projects ({resume.projects.length})
                          </h4>
                          <div className="space-y-2.5">
                            {resume.projects.map((proj, idx) => (
                              <div
                                key={idx}
                                className="rounded-xl bg-slate-800/40 border border-white/[0.06] p-3.5 space-y-1"
                              >
                                <div className="flex items-center justify-between gap-2 flex-wrap">
                                  <h5 className="text-xs font-bold text-white">{proj.name}</h5>
                                  {proj.link && (
                                    <a
                                      href={proj.link.startsWith('http') ? proj.link : `https://${proj.link}`}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="text-indigo-400 hover:text-indigo-300 text-xs inline-flex items-center gap-1 font-medium hover:underline"
                                    >
                                      <span>Project Link</span>
                                      <svg className="w-3 h-3" viewBox="0 0 20 20" fill="currentColor">
                                        <path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z" />
                                      </svg>
                                    </a>
                                  )}
                                </div>
                                {proj.techStack && (
                                  <p className="text-[0.72rem] text-purple-300 font-medium">
                                    Stack: {proj.techStack}
                                  </p>
                                )}
                                {proj.description && (
                                  <p className="text-xs text-slate-400 leading-relaxed whitespace-pre-wrap">
                                    {proj.description}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Resume Skills */}
                      {resume.skills && resume.skills.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                            Resume Skills
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {resume.skills.map((skill, idx) => (
                              <span
                                key={idx}
                                className="text-xs px-2.5 py-1 rounded-xl bg-purple-500/10 text-purple-300 border border-purple-500/20 font-medium"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-12 space-y-2">
                      <div className="w-12 h-12 rounded-2xl bg-white/[0.03] border border-white/[0.08] mx-auto flex items-center justify-center text-xl">
                        📄
                      </div>
                      <h4 className="text-sm font-semibold text-white">No JobLens Resume Found</h4>
                      <p className="text-xs text-slate-400 max-w-sm mx-auto">
                        This candidate has not built or published a resume using the JobLens Resume Builder yet.
                      </p>
                    </div>
                  )
                )}
              </div>

              {/* Modal Footer / Hiring Decision Actions */}
              <div className="px-6 py-4 border-t border-white/[0.08] bg-slate-950/80 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span>Current Stage:</span>
                  <span className={`px-2 py-0.5 rounded-full border text-[0.68rem] font-bold uppercase tracking-wider ${cfg.badge}`}>
                    {cfg.label}
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap justify-end">
                  {inspectingApp.status !== 'shortlisted' && (
                    <button
                      type="button"
                      disabled={isModalUpdating}
                      onClick={() =>
                        handleStatusChange(inspectingApp._id, candidateName, 'shortlisted')
                      }
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold text-purple-200 bg-purple-600/30 hover:bg-purple-600/50 border border-purple-500/40 transition-all cursor-pointer disabled:opacity-50"
                    >
                      ★ Shortlist
                    </button>
                  )}

                  {inspectingApp.status !== 'accepted' && (
                    <button
                      type="button"
                      disabled={isModalUpdating}
                      onClick={() =>
                        handleStatusChange(inspectingApp._id, candidateName, 'accepted')
                      }
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold text-emerald-200 bg-emerald-600/30 hover:bg-emerald-600/50 border border-emerald-500/40 transition-all cursor-pointer disabled:opacity-50"
                    >
                      ✓ Offer Accepted
                    </button>
                  )}

                  {inspectingApp.status !== 'rejected' && (
                    <button
                      type="button"
                      disabled={isModalUpdating}
                      onClick={() =>
                        handleStatusChange(inspectingApp._id, candidateName, 'rejected')
                      }
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-200 bg-rose-600/30 hover:bg-rose-600/50 border border-rose-500/40 transition-all cursor-pointer disabled:opacity-50"
                    >
                      ✕ Not Selected
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setInspectingApp(null)}
                    className="px-4 py-1.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-white/10 transition-all cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
