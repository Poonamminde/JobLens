import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import type { JobPost, CompanySummary } from '../../api/jobPostApi';

interface UserJobCardProps {
  job: JobPost;
  layout?: 'list' | 'grid';
  hasApplied?: boolean;
}

export const UserJobCard: React.FC<UserJobCardProps> = ({
  job,
  layout = 'list',
  hasApplied,
}) => {
  const { user } = useAuth();
  const isRecruiter = user?.role === 'recruiter';
  const isApplied = hasApplied !== undefined ? hasApplied : Boolean(job.hasApplied);
  const company =
    typeof job.companyId === 'object' && job.companyId !== null
      ? (job.companyId as CompanySummary)
      : null;

  const companyName = company?.companyName || 'Verified Company';
  const companyLogo = company?.logoUrl;
  const companyIndustry = company?.industry;

  const initials = companyName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const salaryText =
    job.salaryMin !== undefined && job.salaryMax !== undefined
      ? `${job.salaryCurrency} ${job.salaryMin.toLocaleString()} – ${job.salaryMax.toLocaleString()}`
      : job.salaryMin !== undefined
      ? `From ${job.salaryCurrency} ${job.salaryMin.toLocaleString()}`
      : job.salaryMax !== undefined
      ? `Up to ${job.salaryCurrency} ${job.salaryMax.toLocaleString()}`
      : 'Competitive';

  const postedDate = job.createdAt
    ? new Date(job.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      })
    : null;

  return (
    <div className="group rounded-2xl border border-slate-800/80 bg-slate-900/70 p-3.5 sm:p-4 shadow-xl shadow-black/10 hover:border-slate-600 hover:bg-slate-900/90 transition-all">
      <div
        className={`flex ${
          layout === 'grid'
            ? 'flex-col gap-3'
            : 'flex-col lg:flex-row lg:items-center justify-between gap-3'
        }`}
      >
        {/* Main Job Info Section */}
        <div className="flex items-start gap-3 flex-1 min-w-0">
          {/* Company Avatar */}
          <div className="w-9 h-9 rounded-xl border border-slate-800 bg-slate-950/80 text-indigo-300 flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden shadow-sm group-hover:scale-105 transition-transform mt-0.5">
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
              <span>{initials}</span>
            )}
          </div>

          {/* Title & Metadata */}
          <div className="space-y-1 flex-1 min-w-0">
            {/* Row 1: Company + Hiring Pill */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs font-semibold text-slate-300">
                {companyName}
              </span>

              {companyIndustry && (
                <span className="rounded-full border border-slate-800 bg-slate-950/60 px-2 py-0.5 text-[10px] text-slate-400">
                  {companyIndustry}
                </span>
              )}

              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-900/60 bg-emerald-950/50 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400"></span>
                </span>
                Hiring
              </span>
            </div>

            {/* Row 2: Job Title */}
            <Link
              to={`/jobs/${job._id}`}
              className="text-sm sm:text-base font-semibold text-slate-100 hover:text-indigo-400 transition-colors block leading-snug truncate"
            >
              {job.title}
            </Link>

            {/* Row 3: Badges / Highlights */}
            <div className="flex items-center gap-1.5 flex-wrap pt-0.5 text-xs">
              {/* Workplace */}
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-950/70 px-2.5 py-0.5 text-xs text-slate-300">
                {job.workplaceType}
              </span>

              {/* Location */}
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-950/70 px-2.5 py-0.5 text-xs text-slate-300">
                📍 {job.location}
              </span>

              {/* Employment */}
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-950/70 px-2.5 py-0.5 text-xs text-slate-300">
                {job.employmentType}
              </span>

              {/* Experience */}
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-950/70 px-2.5 py-0.5 text-xs text-slate-300">
                {job.experienceLevel}
              </span>

              {/* Salary */}
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-900/60 bg-emerald-950/50 px-2.5 py-0.5 text-xs text-emerald-300 font-medium">
                💰 {salaryText}
              </span>
            </div>

            {/* Skills Tags List */}
            {job.skills && job.skills.length > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap pt-1">
                {job.skills.slice(0, 4).map((skill, idx) => (
                  <span
                    key={idx}
                    className="rounded-full border border-slate-700 bg-slate-950/80 px-2.5 py-0.5 text-xs text-slate-200"
                  >
                    {skill}
                  </span>
                ))}
                {job.skills.length > 4 && (
                  <span className="text-xs text-slate-400">
                    +{job.skills.length - 4}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Action / View Details Button */}
        <div
          className={`flex ${
            layout === 'grid'
              ? 'items-center justify-between pt-2.5 border-t border-slate-800'
              : 'flex-row lg:flex-col items-center lg:items-end justify-between lg:justify-center gap-2 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-800'
          }`}
        >
          {postedDate && (
            <span className="text-xs text-slate-400">
              {postedDate}
            </span>
          )}

          <div className="flex items-center gap-2">
            <Link
              to={`/jobs/${job._id}`}
              className="rounded-xl border border-slate-700 bg-slate-950/70 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-900 hover:border-slate-600 transition-all whitespace-nowrap"
            >
              Details
            </Link>
            {isApplied ? (
              <span
                className="inline-flex items-center gap-1 rounded-xl border border-emerald-900/60 bg-emerald-950/60 px-3 py-1.5 text-xs font-medium text-emerald-300 whitespace-nowrap"
                title="You have already applied for this position"
              >
                <svg className="w-3.5 h-3.5 text-emerald-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                <span>Applied</span>
              </span>
            ) : (
              !isRecruiter && (
                <Link
                  to={`/jobs/${job._id}?apply=true`}
                  className="rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-500 shadow-md shadow-indigo-600/20 transition-all whitespace-nowrap inline-flex items-center gap-1"
                >
                  <span>Apply</span>
                  <span>→</span>
                </Link>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserJobCard;
