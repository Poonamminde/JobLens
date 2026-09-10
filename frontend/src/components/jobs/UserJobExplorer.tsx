import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../hooks/useAuth';
import {
  fetchExploreJobPosts,
  fetchMySubmittedApplications,
  type JobPost,
} from '../../api/jobPostApi';
import UserJobCard from './UserJobCard';
import UserJobFilters from './UserJobFilters';

export const UserJobExplorer: React.FC = () => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<JobPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [appliedJobIds, setAppliedJobIds] = useState<Set<string>>(new Set());

  // Filters
  const [search, setSearch] = useState('');
  const [workplaceType, setWorkplaceType] = useState('');
  const [employmentType, setEmploymentType] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('');

  // Layout View Mode (List vs Grid)
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  // Tab Scope: 'all' (all openings) | 'applied' (applied openings)
  const [tabScope, setTabScope] = useState<'all' | 'applied'>('all');

  // Load user's submitted applications
  const loadAppliedJobs = useCallback(async () => {
    if (user && user.role !== 'recruiter') {
      try {
        const myApps = await fetchMySubmittedApplications();
        const ids = new Set<string>();
        myApps.forEach((app) => {
          const id =
            typeof app.jobPostId === 'object' && app.jobPostId !== null
              ? app.jobPostId._id
              : String(app.jobPostId || '');
          if (id) ids.add(String(id));
        });
        setAppliedJobIds(ids);
      } catch {
        // silently fallback to job.hasApplied
      }
    }
  }, [user]);

  useEffect(() => {
    void loadAppliedJobs();
  }, [loadAppliedJobs]);

  const loadJobs = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchExploreJobPosts({
        search: search.trim() || undefined,
        workplaceType: workplaceType || undefined,
        employmentType: employmentType || undefined,
        experienceLevel: experienceLevel || undefined,
      });
      setJobs(data || []);
    } catch (err) {
      console.error('Failed to load active job postings:', err);
      setError(err instanceof Error ? err.message : 'Failed to load job postings');
    } finally {
      setLoading(false);
    }
  }, [search, workplaceType, employmentType, experienceLevel]);

  // Fast 300ms debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      void loadJobs();
    }, 300);
    return () => clearTimeout(timer);
  }, [loadJobs]);

  const handleResetFilters = () => {
    setSearch('');
    setWorkplaceType('');
    setEmploymentType('');
    setExperienceLevel('');
  };

  const isJobApplied = useCallback(
    (job: JobPost) => Boolean(job.hasApplied || appliedJobIds.has(String(job._id))),
    [appliedJobIds]
  );

  const appliedJobsCount = jobs.filter(isJobApplied).length;
  const displayedJobs = tabScope === 'applied' ? jobs.filter(isJobApplied) : jobs;

  return (
    <div className="space-y-3.5">
      {/* Compact Top Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1">
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Explore Jobs
          </h1>
          <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-950/70 text-emerald-300 border border-emerald-800/80">
            ● Live
          </span>
          <span className="text-xs text-slate-400 font-medium">
            (<strong className="text-slate-200">{displayedJobs.length}</strong>{' '}
            {tabScope === 'applied' ? 'applied' : 'active'}{' '}
            {displayedJobs.length === 1 ? 'role' : 'roles'})
          </span>
        </div>

        {/* Header Right Actions: Scope Switcher & Refresh */}
        <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
          {user && user.role !== 'recruiter' && (
            <div className="flex items-center gap-1 p-1 rounded-2xl border border-slate-800 bg-slate-950/80">
              <button
                type="button"
                onClick={() => setTabScope('all')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                  tabScope === 'all'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                }`}
              >
                <span>All Openings</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-md font-semibold ${
                    tabScope === 'all'
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {jobs.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setTabScope('applied')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                  tabScope === 'applied'
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                }`}
              >
                <svg className="w-3.5 h-3.5 text-emerald-300" viewBox="0 0 20 20" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>Applied</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-md font-semibold ${
                    tabScope === 'applied'
                      ? 'bg-white/20 text-white'
                      : 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/80'
                  }`}
                >
                  {appliedJobsCount}
                </span>
              </button>
            </div>
          )}

          {/* Refresh Button */}
          <button
            type="button"
            onClick={() => {
              void loadJobs();
              void loadAppliedJobs();
            }}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-700 bg-slate-950/70 hover:bg-slate-900 hover:border-slate-600 text-xs font-medium text-slate-200 transition-all cursor-pointer disabled:opacity-50"
            title="Refresh job listings"
          >
            <svg
              className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-indigo-400' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      {/* Filter Section (Non-Boxed, Integrated) */}
      <UserJobFilters
        search={search}
        onSearchChange={setSearch}
        workplaceType={workplaceType}
        onWorkplaceChange={setWorkplaceType}
        employmentType={employmentType}
        onEmploymentChange={setEmploymentType}
        experienceLevel={experienceLevel}
        onExperienceChange={setExperienceLevel}
        totalCount={displayedJobs.length}
        onReset={handleResetFilters}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {/* Error Alert */}
      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium flex items-center justify-between gap-3 animate-fadeIn">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-rose-400 shrink-0" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => void loadJobs()}
            className="px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 font-semibold cursor-pointer transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {/* Jobs Listing or Skeleton State */}
      {loading ? (
        <div className="space-y-2.5">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="rounded-2xl p-4 border border-slate-800/80 bg-slate-900/70 animate-pulse space-y-2"
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-800 shrink-0" />
                <div className="space-y-1.5 flex-1">
                  <div className="w-1/4 h-2.5 bg-slate-800 rounded" />
                  <div className="w-1/2 h-4 bg-slate-700 rounded" />
                  <div className="flex gap-1.5 pt-0.5">
                    <div className="w-16 h-4 bg-slate-800 rounded-full" />
                    <div className="w-20 h-4 bg-slate-800 rounded-full" />
                    <div className="w-24 h-4 bg-slate-800 rounded-full" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : displayedJobs.length === 0 ? (
        <div className="py-12 text-center rounded-2xl border border-slate-800/80 bg-slate-900/70 p-8 shadow-2xl shadow-black/20">
          {tabScope === 'applied' && appliedJobsCount === 0 ? (
            <>
              <div className="w-12 h-12 rounded-xl bg-emerald-950/70 text-emerald-400 border border-emerald-800/80 flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
              <h3 className="text-base font-semibold text-white mb-1">
                No Applications Submitted Yet
              </h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto mb-4 leading-relaxed">
                You haven't applied to any job postings on JobLens yet. Browse all available openings to submit your application.
              </p>
              <button
                type="button"
                onClick={() => setTabScope('all')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/20 transition-all cursor-pointer"
              >
                <span>Browse All Openings</span>
              </button>
            </>
          ) : tabScope === 'applied' ? (
            <>
              <div className="w-12 h-12 rounded-xl bg-indigo-950/70 text-indigo-400 border border-indigo-800/80 flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <h3 className="text-base font-semibold text-white mb-1">
                No Matching Applied Jobs
              </h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto mb-4 leading-relaxed">
                None of your applied roles match the active filter criteria. Try clearing some filters.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/20 transition-all cursor-pointer"
              >
                <span>Reset Filters</span>
              </button>
            </>
          ) : (
            <>
              <div className="w-12 h-12 rounded-xl bg-indigo-950/70 text-indigo-400 border border-indigo-800/80 flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <h3 className="text-base font-semibold text-white mb-1">
                No Matching Job Openings
              </h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto mb-4 leading-relaxed">
                {search || workplaceType || employmentType || experienceLevel
                  ? 'No positions match your filters. Try clearing some criteria to see more.'
                  : 'There are currently no active job posts. Please check back soon!'}
              </p>
              {(search || workplaceType || employmentType || experienceLevel) && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/20 transition-all cursor-pointer"
                >
                  <span>Reset All Filters</span>
                </button>
              )}
            </>
          )}
        </div>
      ) : (
        /* Job Cards (List or Grid) */
        <div
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5'
              : 'space-y-2'
          }
        >
          {displayedJobs.map((job) => (
            <UserJobCard
              key={job._id}
              job={job}
              layout={viewMode}
              hasApplied={isJobApplied(job)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default UserJobExplorer;
