import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import {
  fetchMyJobPosts,
  createJobPost,
  updateJobPost,
  deleteJobPost,
  type JobPost,
  type JobPostInput,
  type WorkplaceType,
  type JobEmploymentType,
  type ExperienceLevel,
  type JobPostStatus,
} from '../../../api/jobPostApi';
import RecruiterJobStats from './RecruiterJobStats';
import RecruiterJobFilterBar from './RecruiterJobFilterBar';
import RecruiterJobCard from './RecruiterJobCard';
import RecruiterJobModal from './RecruiterJobModal';
import RecruiterJobDeleteModal from './RecruiterJobDeleteModal';

export const RecruiterJobManager: React.FC = () => {
  const { user } = useAuth();

  const [jobs, setJobs] = useState<JobPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'all' | JobPostStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [feedback, setFeedback] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Modal State for Create/Edit
  const [modalOpen, setModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<JobPost | null>(null);
  const [savingJob, setSavingJob] = useState(false);
  const [expandedJobId, setExpandedJobId] = useState<string | null>(null);

  // Delete Confirmation Modal State
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [jobToDelete, setJobToDelete] = useState<{ id: string; title: string } | null>(null);
  const [deletingJob, setDeletingJob] = useState(false);

  // Form Fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [workplaceType, setWorkplaceType] = useState<WorkplaceType>('Remote');
  const [employmentType, setEmploymentType] = useState<JobEmploymentType>('Full-time');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('Mid Level');
  const [salaryMin, setSalaryMin] = useState<string>('');
  const [salaryMax, setSalaryMax] = useState<string>('');
  const [salaryCurrency, setSalaryCurrency] = useState('USD');
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [openings, setOpenings] = useState<number>(1);
  const [status, setStatus] = useState<JobPostStatus>('active');

  const loadJobs = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchMyJobPosts();
      setJobs(data || []);
    } catch (err) {
      console.error('Failed to load job posts:', err);
      setFeedback({
        text: err instanceof Error ? err.message : 'Failed to load your job posts',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadJobs();
  }, [loadJobs]);

  // Modal open for create
  const handleOpenCreate = () => {
    setEditingJob(null);
    setTitle('');
    setDescription('');
    setLocation(user?.company?.companyName ? `${user.company.companyName} HQ / Remote` : 'Remote');
    setWorkplaceType('Remote');
    setEmploymentType('Full-time');
    setExperienceLevel('Mid Level');
    setSalaryMin('');
    setSalaryMax('');
    setSalaryCurrency('USD');
    setSkills([]);
    setSkillInput('');
    setOpenings(1);
    setStatus('active');
    setModalOpen(true);
  };

  // Modal open for edit
  const handleOpenEdit = (job: JobPost) => {
    setEditingJob(job);
    setTitle(job.title);
    setDescription(job.description);
    setLocation(job.location);
    setWorkplaceType(job.workplaceType);
    setEmploymentType(job.employmentType);
    setExperienceLevel(job.experienceLevel);
    setSalaryMin(job.salaryMin !== undefined ? String(job.salaryMin) : '');
    setSalaryMax(job.salaryMax !== undefined ? String(job.salaryMax) : '');
    setSalaryCurrency(job.salaryCurrency || 'USD');
    setSkills(Array.isArray(job.skills) ? job.skills : []);
    setSkillInput('');
    setOpenings(job.openings || 1);
    setStatus(job.status);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingJob(null);
  };

  // Add / remove skill tag
  const handleAddSkill = () => {
    const trimmed = skillInput.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills([...skills, trimmed]);
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  // Save Job Post
  const handleSaveJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !location.trim()) {
      setFeedback({ text: 'Please fill in all required fields (*)', type: 'error' });
      return;
    }

    setSavingJob(true);
    setFeedback(null);

    const payload: JobPostInput = {
      title: title.trim(),
      description: description.trim(),
      location: location.trim(),
      workplaceType,
      employmentType,
      experienceLevel,
      salaryMin: salaryMin ? Number(salaryMin) : undefined,
      salaryMax: salaryMax ? Number(salaryMax) : undefined,
      salaryCurrency,
      skills,
      openings: Number(openings) || 1,
      status,
    };

    try {
      if (editingJob) {
        const updated = await updateJobPost(editingJob._id, payload);
        setJobs((prev) => prev.map((j) => (j._id === updated._id ? updated : j)));
        setFeedback({ text: `✓ Job post "${title}" updated successfully!`, type: 'success' });
      } else {
        const created = await createJobPost(payload);
        setJobs((prev) => [created, ...prev]);
        setFeedback({ text: `✓ Job post "${title}" published successfully!`, type: 'success' });
      }
      handleCloseModal();
    } catch (err) {
      setFeedback({
        text: err instanceof Error ? err.message : 'Failed to save job post',
        type: 'error',
      });
    } finally {
      setSavingJob(false);
    }
  };

  // Quick toggle status
  const handleToggleStatus = async (job: JobPost) => {
    const newStatus: JobPostStatus = job.status === 'active' ? 'closed' : 'active';
    try {
      const updated = await updateJobPost(job._id, { status: newStatus });
      setJobs((prev) => prev.map((j) => (j._id === updated._id ? updated : j)));
      setFeedback({
        text: `Job status changed to ${newStatus}.`,
        type: 'success',
      });
    } catch (err) {
      setFeedback({
        text: err instanceof Error ? err.message : 'Failed to update job status',
        type: 'error',
      });
    }
  };

  // Delete Job Post confirmation
  const handleOpenDelete = (job: JobPost) => {
    setJobToDelete({ id: job._id, title: job.title });
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!jobToDelete) return;

    setDeletingJob(true);
    try {
      await deleteJobPost(jobToDelete.id);
      setJobs((prev) => prev.filter((j) => j._id !== jobToDelete.id));
      setFeedback({ text: `Job post "${jobToDelete.title}" was deleted.`, type: 'success' });
      setDeleteModalOpen(false);
      setJobToDelete(null);
    } catch (err) {
      setFeedback({
        text: err instanceof Error ? err.message : 'Failed to delete job post',
        type: 'error',
      });
    } finally {
      setDeletingJob(false);
    }
  };

  // Filter computations
  const activeJobsCount = jobs.filter((j) => j.status === 'active').length;
  const draftJobsCount = jobs.filter((j) => j.status === 'draft').length;
  const closedJobsCount = jobs.filter((j) => j.status === 'closed').length;
  const totalApplicantsCount = jobs.reduce((sum, j) => sum + (j.applicantCount || 0), 0);

  const filteredJobs = jobs.filter((job) => {
    if (statusFilter !== 'all' && job.status !== statusFilter) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = job.title.toLowerCase().includes(q);
      const matchLocation = job.location.toLowerCase().includes(q);
      const matchSkill = job.skills?.some((s) => s.toLowerCase().includes(q));
      if (!matchTitle && !matchLocation && !matchSkill) return false;
    }

    return true;
  });

  return (
    <div className="space-y-6 animate-fadeIn">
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
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20 flex items-center justify-center shrink-0">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-white tracking-tight">
                My Job Posts
              </h2>
              {user?.company?.companyName && (
                <span className="text-[0.68rem] font-bold px-2.5 py-0.5 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30">
                  {user.company.companyName}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">
              Create, publish, and manage your job openings for {user?.company?.companyName || 'your company'}.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0 flex-wrap">
            <Link
              to="/recruiter/applications"
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold text-indigo-200 bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 transition-all cursor-pointer shadow-md"
              title="Review candidate applications on dedicated page"
            >
              <svg className="w-4 h-4 text-indigo-400" viewBox="0 0 20 20" fill="currentColor">
                <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
              </svg>
              <span>All Applications</span>
              <span className="px-1.5 py-0.2 rounded-full bg-indigo-500 text-white text-[0.65rem] font-extrabold">
                {totalApplicantsCount}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => void loadJobs()}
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

            <button
              type="button"
              onClick={handleOpenCreate}
              id="create-job-post-btn"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 transition-all shadow-lg shadow-purple-600/25 cursor-pointer active:scale-95"
            >
              <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
              </svg>
              <span>Post a New Job</span>
            </button>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <RecruiterJobStats
          totalJobs={jobs.length}
          activeCount={activeJobsCount}
          draftCount={draftJobsCount}
          closedCount={closedJobsCount}
        />
      </div>

      {/* Feedback banner */}
      {feedback && (
        <div
          className={`p-4 rounded-2xl flex items-center justify-between gap-3 text-xs font-medium border animate-fadeIn ${
            feedback.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-red-500/10 border-red-500/30 text-red-300'
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-slate-400 hover:text-white font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Controls: Status Filter Tabs & Search */}
      <RecruiterJobFilterBar
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        totalCount={jobs.length}
        activeCount={activeJobsCount}
        draftCount={draftJobsCount}
        closedCount={closedJobsCount}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Jobs List */}
      {loading ? (
        <div className="py-20 text-center text-slate-400 text-xs flex flex-col items-center justify-center gap-3">
          <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
          <span>Loading your job postings…</span>
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-white/[0.08] rounded-3xl p-8 bg-white/[0.01]">
          <div className="w-14 h-14 rounded-2xl bg-white/[0.03] text-slate-500 flex items-center justify-center mx-auto mb-3">
            <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <h3 className="text-base font-bold text-slate-200 mb-1">
            {jobs.length === 0
              ? 'You Haven’t Posted Any Jobs Yet'
              : 'No matching job postings found'}
          </h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto mb-5 leading-relaxed">
            {jobs.length === 0
              ? `Publish job openings to hire talent for ${user?.company?.companyName || 'your company'}.`
              : 'Try clearing your search query or switching status filters.'}
          </p>
          {jobs.length === 0 && (
            <button
              type="button"
              onClick={handleOpenCreate}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 transition-all shadow-md shadow-purple-600/30 cursor-pointer"
            >
              + Create First Job Post
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredJobs.map((job) => (
            <RecruiterJobCard
              key={job._id}
              job={job}
              isExpanded={expandedJobId === job._id}
              onToggleExpand={(id) => setExpandedJobId((prev) => (prev === id ? null : id))}
              onToggleStatus={handleToggleStatus}
              onEdit={handleOpenEdit}
              onDelete={handleOpenDelete}
            />
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <RecruiterJobModal
        isOpen={modalOpen}
        isEditing={Boolean(editingJob)}
        companyName={user?.company?.companyName || ''}
        title={title}
        setTitle={setTitle}
        location={location}
        setLocation={setLocation}
        workplaceType={workplaceType}
        setWorkplaceType={setWorkplaceType}
        employmentType={employmentType}
        setEmploymentType={setEmploymentType}
        experienceLevel={experienceLevel}
        setExperienceLevel={setExperienceLevel}
        salaryMin={salaryMin}
        setSalaryMin={setSalaryMin}
        salaryMax={salaryMax}
        setSalaryMax={setSalaryMax}
        salaryCurrency={salaryCurrency}
        setSalaryCurrency={setSalaryCurrency}
        skills={skills}
        skillInput={skillInput}
        setSkillInput={setSkillInput}
        onAddSkill={handleAddSkill}
        onRemoveSkill={handleRemoveSkill}
        openings={openings}
        setOpenings={setOpenings}
        status={status}
        setStatus={setStatus}
        description={description}
        setDescription={setDescription}
        saving={savingJob}
        onClose={handleCloseModal}
        onSubmit={handleSaveJob}
      />

      {/* Delete Confirmation Modal */}
      <RecruiterJobDeleteModal
        isOpen={deleteModalOpen}
        jobTitle={jobToDelete?.title || ''}
        loading={deletingJob}
        onClose={() => {
          setDeleteModalOpen(false);
          setJobToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};

export default RecruiterJobManager;

