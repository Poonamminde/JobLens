import React from 'react';
import { Link } from 'react-router-dom';
import type { JobPost } from '../../../api/jobPostApi';

interface RecruiterJobCardProps {
  job: JobPost;
  showAuthor?: boolean;
  isExpanded: boolean;
  onToggleExpand: (jobId: string) => void;
  onToggleStatus: (job: JobPost) => void;
  onEdit: (job: JobPost) => void;
  onDelete: (job: JobPost) => void;
}

export const RecruiterJobCard: React.FC<RecruiterJobCardProps> = ({
  job,
  showAuthor = false,
  isExpanded,
  onToggleExpand,
  onToggleStatus,
  onEdit,
  onDelete,
}) => {
  const salaryText =
    job.salaryMin !== undefined && job.salaryMax !== undefined
      ? `${job.salaryCurrency} ${job.salaryMin.toLocaleString()} - ${job.salaryMax.toLocaleString()}`
      : job.salaryMin !== undefined
      ? `From ${job.salaryCurrency} ${job.salaryMin.toLocaleString()}`
      : job.salaryMax !== undefined
      ? `Up to ${job.salaryCurrency} ${job.salaryMax.toLocaleString()}`
      : 'Salary not disclosed';

  return (
    <div
      className="rounded-xl p-3.5 sm:p-4 border transition-all duration-200 hover:border-purple-500/30 hover:shadow-[0_4px_20px_rgba(168,85,247,0.06)]"
      style={{
        background: 'linear-gradient(145deg, rgba(168,85,247,0.04), rgba(15,23,42,0.75))',
        borderColor: 'rgba(255,255,255,0.08)',
      }}
    >
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
        {/* Job Primary Details */}
        <div className="space-y-1.5 flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-base font-bold text-white tracking-tight hover:text-purple-300 transition-colors">
              {job.title}
            </h3>

            {/* Status Badge */}
            <span
              className={`text-[0.62rem] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                job.status === 'active'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : job.status === 'draft'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'bg-slate-700/50 text-slate-400 border border-white/[0.08]'
              }`}
            >
              {job.status}
            </span>

            {/* Applicant Count Pill */}
            <Link
              to={`/recruiter/applications?jobPostId=${job._id}`}
              className="inline-flex items-center gap-1 text-[0.65rem] font-bold px-2 py-0.5 rounded-full bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 border border-indigo-500/30 transition-all cursor-pointer"
              title="View candidate applications for this position"
            >
              <span>👥</span>
              <span>{job.applicantCount || 0} {job.applicantCount === 1 ? 'Applicant' : 'Applicants'}</span>
            </Link>
          </div>

          {/* Metadata Pills */}
          <div className="flex items-center gap-2 text-[0.7rem] text-slate-400 flex-wrap">
            <span className="flex items-center gap-1 text-slate-300">
              📍 {job.location}
            </span>
            <span className="px-1.5 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.06]">
              💼 {job.workplaceType}
            </span>
            <span className="px-1.5 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.06]">
              ⏱ {job.employmentType}
            </span>
            <span className="px-1.5 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.06]">
              🎯 {job.experienceLevel}
            </span>
            <span className="text-emerald-400 font-semibold">
              💰 {salaryText}
            </span>
            {job.openings > 1 && (
              <span className="text-indigo-300">
                👥 {job.openings} Openings
              </span>
            )}
            {showAuthor && job.recruiterId?.name && (
              <span className="px-1.5 py-0.5 rounded-md bg-purple-500/10 border border-purple-500/20 text-purple-300">
                👤 Posted by {job.recruiterId.name}
              </span>
            )}
          </div>

          {/* Skills Tags */}
          {job.skills && job.skills.length > 0 && (
            <div className="flex items-center gap-1 flex-wrap pt-0.5">
              {job.skills.slice(0, 4).map((skill, idx) => (
                <span
                  key={idx}
                  className="text-[0.62rem] font-medium px-1.5 py-0.2 rounded bg-purple-500/10 text-purple-300 border border-purple-500/20"
                >
                  {skill}
                </span>
              ))}
              {job.skills.length > 4 && (
                <span className="text-[0.6rem] text-slate-400">
                  +{job.skills.length - 4} more
                </span>
              )}
            </div>
          )}
        </div>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-1.5 shrink-0 self-end lg:self-auto pt-1.5 lg:pt-0 flex-wrap">
          <Link
            to={`/recruiter/applications?jobPostId=${job._id}`}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-indigo-300 hover:text-white bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 transition-all cursor-pointer shadow-sm"
            title="View candidate applications on dedicated page"
          >
            <svg className="w-3 h-3" viewBox="0 0 20 20" fill="currentColor">
              <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
            </svg>
            <span>Applicants ({job.applicantCount || 0})</span>
          </Link>

          <button
            type="button"
            onClick={() => onToggleExpand(job._id)}
            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-white bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.08] transition-all cursor-pointer"
          >
            {isExpanded ? 'Hide Details' : 'View Description'}
          </button>

          <button
            type="button"
            onClick={() => onToggleStatus(job)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${
              job.status === 'active'
                ? 'text-amber-300 hover:text-amber-200 bg-amber-500/10 border-amber-500/30 hover:bg-amber-500/20'
                : 'text-emerald-300 hover:text-emerald-200 bg-emerald-500/10 border-emerald-500/30 hover:bg-emerald-500/20'
            }`}
          >
            {job.status === 'active' ? 'Close Post' : 'Reactivate'}
          </button>

          <button
            type="button"
            onClick={() => onEdit(job)}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold text-purple-300 hover:text-white bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 transition-all cursor-pointer"
          >
            Edit
          </button>

          <button
            type="button"
            onClick={() => onDelete(job)}
            className="px-2.5 py-1.5 rounded-xl text-xs font-semibold text-rose-400 hover:text-rose-200 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 transition-all cursor-pointer"
            title="Delete Job Post"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Collapsible Full Description */}
      {isExpanded && (
        <div className="mt-4 pt-4 border-t border-white/[0.06] text-xs text-slate-300 whitespace-pre-wrap leading-relaxed animate-fadeIn">
          <h4 className="font-bold text-slate-200 mb-2">Job Description:</h4>
          <p className="bg-slate-900/60 p-4 rounded-xl border border-white/[0.04] text-slate-300">
            {job.description}
          </p>
          <div className="flex items-center justify-between text-[0.7rem] text-slate-500 mt-2">
            <span>Posted: {new Date(job.createdAt).toLocaleDateString()}</span>
            <span>Last Updated: {new Date(job.updatedAt).toLocaleDateString()}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecruiterJobCard;

