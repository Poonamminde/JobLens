import { useState, useCallback, useEffect } from 'react';
import { fetchJobs, fetchStats, createJob, updateJob, deleteJob } from '../../api/jobApi';
import type { JobFilters } from '../../api/jobApi';
import type { JobApplication, JobFormData, ApplicationStatus, JobStats } from '../../types/jobApplication';
import { PLATFORMS } from '../../types/jobApplication';
import { Card, Button, SearchInput } from '../common';
import JobCard from './JobCard';
import JobFormModal from './JobFormModal';
import DeleteConfirmModal from './DeleteConfirmModal';

const defaultStats: JobStats = { total: 0, applied: 0, interviews: 0, offers: 0, rejected: 0 };

export default function ExternalApplicationsList() {
  const [jobs, setJobs] = useState<JobApplication[]>([]);
  const [stats, setStats] = useState<JobStats>(defaultStats);
  const [filters, setFilters] = useState<JobFilters>({ sort: 'date_desc' });
  const [searchInput, setSearchInput] = useState('');

  const [loadingJobs, setLoadingJobs] = useState(true);
  const [loadingStats, setLoadingStats] = useState(true);
  const [error, setError] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editJob, setEditJob] = useState<JobApplication | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<JobApplication | null>(null);
  const [deleting, setDeleting] = useState(false);

  // ── Data loading ──────────────────────────────────────────────────────────
  const loadJobs = useCallback(async () => {
    setLoadingJobs(true);
    setError('');
    try {
      const data = await fetchJobs(filters);
      setJobs(data);
    } catch {
      setError('Failed to load external job applications. Please try again.');
    } finally {
      setLoadingJobs(false);
    }
  }, [filters]);

  const loadStats = useCallback(async () => {
    setLoadingStats(true);
    try {
      const data = await fetchStats();
      setStats(data);
    } finally {
      setLoadingStats(false);
    }
  }, []);

  useEffect(() => {
    void loadJobs();
  }, [loadJobs]);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  // ── CRUD handlers ─────────────────────────────────────────────────────────
  const handleSave = async (data: JobFormData) => {
    if (editJob) {
      await updateJob(editJob._id, data);
    } else {
      await createJob(data);
    }
    await Promise.all([loadJobs(), loadStats()]);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteJob(deleteTarget._id);
      setDeleteTarget(null);
      await Promise.all([loadJobs(), loadStats()]);
    } finally {
      setDeleting(false);
    }
  };

  const handleStatusChange = async (id: string, status: ApplicationStatus) => {
    const job = jobs.find((j) => j._id === id);
    if (!job) return;
    // Optimistic update
    setJobs((prev) => prev.map((j) => (j._id === id ? { ...j, status } : j)));
    try {
      const form: JobFormData = {
        jobTitle: job.jobTitle,
        companyName: job.companyName,
        jobDescription: job.jobDescription ?? '',
        jobLocation: job.jobLocation,
        employmentType: job.employmentType,
        salaryMin: job.salaryRange?.min?.toString() ?? '',
        salaryMax: job.salaryRange?.max?.toString() ?? '',
        currency: job.salaryRange?.currency ?? 'INR',
        skillsRequired: job.skillsRequired,
        jobUrl: job.jobUrl ?? '',
        platformSource: job.platformSource,
        recruiterEmail: job.recruiterEmail ?? '',
        applicationDate: job.applicationDate.split('T')[0] ?? '',
        status,
        notes: job.notes ?? '',
      };
      await updateJob(id, form);
      await loadStats();
    } catch {
      // Revert on failure
      setJobs((prev) => prev.map((j) => (j._id === id ? { ...j, status: job.status } : j)));
    }
  };

  const openAdd = () => {
    setEditJob(null);
    setFormOpen(true);
  };

  const openEdit = (j: JobApplication) => {
    setEditJob(j);
    setFormOpen(true);
  };

  // Status Filter Tabs
  const statusTabs = [
    { label: 'All', value: '', count: stats.total },
    { label: 'Applied', value: 'Applied', count: stats.applied },
    { label: 'Interviewing', value: 'Interview Scheduled', count: stats.interviews },
    { label: 'Offers', value: 'Offer Received', count: stats.offers },
    { label: 'Rejected', value: 'Rejected', count: stats.rejected },
    { label: 'Saved', value: 'Saved', count: undefined },
  ];

  return (
    <div className="space-y-3.5">
      {/* Search, Platform Filter & Add Application Button */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
        <div className="flex flex-col sm:flex-row flex-1 items-stretch sm:items-center gap-2">
          {/* Search Box */}
          <div className="flex-1 max-w-md">
            <SearchInput
              placeholder="Search by title, company, or skills..."
              value={searchInput}
              onChange={(val) => {
                setSearchInput(val);
                if (!val) {
                  setFilters((prev) => ({ ...prev, search: undefined }));
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setFilters((prev) => ({ ...prev, search: searchInput || undefined }));
                }
              }}
              onBlur={() => {
                setFilters((prev) => ({ ...prev, search: searchInput || undefined }));
              }}
              size="sm"
            />
          </div>

          {/* Platform Filter Dropdown */}
          <div className="relative sm:w-40 shrink-0">
            <select
              value={filters.platform ?? ''}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, platform: e.target.value || undefined }))
              }
              className="w-full h-9 px-3 pr-8 rounded-xl bg-slate-950/70 border border-slate-800 text-xs font-medium text-slate-200 appearance-none cursor-pointer outline-none focus:border-indigo-400 transition-all"
            >
              <option value="">All Platforms</option>
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            <span className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
              <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </span>
          </div>
        </div>

        {/* Add External Application Button */}
        <Button
          variant="primary"
          size="sm"
          onClick={openAdd}
          icon={
            <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                clipRule="evenodd"
              />
            </svg>
          }
        >
          Add Application
        </Button>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
        {statusTabs.map((tab) => {
          const isActive =
            tab.value === ''
              ? !filters.status
              : filters.status === tab.value;

          return (
            <button
              key={tab.label}
              type="button"
              onClick={() =>
                setFilters((prev) => ({
                  ...prev,
                  status: tab.value || undefined,
                }))
              }
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer whitespace-nowrap border ${
                isActive
                  ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/20'
                  : 'bg-slate-950/70 text-slate-400 hover:text-slate-200 hover:bg-slate-900 hover:border-slate-700 border-slate-800'
              }`}
            >
              <span>{tab.label}</span>
              {tab.count !== undefined && !loadingStats && (
                <span
                  className={`px-1.5 py-0.2 rounded-md text-[0.65rem] font-bold ${
                    isActive ? 'bg-indigo-700/80 text-white' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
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
            onClick={() => void loadJobs()}
            className="ml-auto text-xs underline font-bold cursor-pointer hover:no-underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Grid List */}
      {loadingJobs ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="rounded-2xl h-44 bg-slate-900/40 border border-slate-800/80 animate-pulse"
            />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <Card variant="compact" className="flex flex-col items-center justify-center py-12 px-4 text-center">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-3">
            <svg
              className="w-6 h-6 text-indigo-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h3 className="text-base font-bold text-slate-200 mb-1">
            No external applications found
          </h3>
          <p className="text-xs text-slate-400 mb-4 max-w-sm">
            {filters.search || filters.status || filters.platform
              ? 'No applications match your current filters. Try resetting search or selecting All.'
              : 'You have not added any external applications yet. Add jobs you applied for on LinkedIn, Naukri, Indeed, or other portals.'}
          </p>
          {filters.search || filters.status || filters.platform ? (
            <Button
              variant="secondary"
              size="xs"
              onClick={() => {
                setSearchInput('');
                setFilters({ sort: 'date_desc' });
              }}
            >
              Reset Filters
            </Button>
          ) : (
            <Button variant="primary" size="sm" onClick={openAdd}>
              Add Your First Application
            </Button>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {jobs.map((job) => (
            <JobCard
              key={job._id}
              job={job}
              onEdit={openEdit}
              onDelete={setDeleteTarget}
              onStatusChange={handleStatusChange}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      <JobFormModal
        open={formOpen}
        job={editJob}
        onClose={() => setFormOpen(false)}
        onSave={handleSave}
      />

      <DeleteConfirmModal
        job={deleteTarget}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
}
