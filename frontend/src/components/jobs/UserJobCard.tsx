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
      : 'Competitive Salary';

  const postedDate = job.createdAt
    ? new Date(job.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      })
    : null;

  const getWorkplaceBadge = (type: string) => {
    switch (type) {
      case 'Remote':
        return {
          bg: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25',
          icon: (
            <svg className="w-3.5 h-3.5 text-emerald-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM4.332 8.027a6.012 6.012 0 011.912-2.706C6.512 5.73 6.974 6 7.5 6A1.5 1.5 0 019 7.5V8a2 2 0 004 0 2 2 0 011.523-1.943A5.977 5.977 0 0116 10c0 .34-.028.675-.083 1H15a2 2 0 00-2 2v.183A6.002 6.002 0 0110 16c-.608 0-1.192-.09-1.741-.26A4.5 4.5 0 017 14.5a3 3 0 00-2.824-2.994 5.986 5.986 0 01.156-3.479z" clipRule="evenodd" />
            </svg>
          ),
        };
      case 'Hybrid':
        return {
          bg: 'bg-purple-500/10 text-purple-300 border-purple-500/25',
          icon: (
            <svg className="w-3.5 h-3.5 text-purple-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a1 1 0 110 2h-3a1 1 0 01-1-1v-2a1 1 0 00-1-1H9a1 1 0 00-1 1v2a1 1 0 01-1 1H4a1 1 0 110-2V4zm3 1h2v2H7V5zm2 4H7v2h2V9zm2-4h2v2h-2V5zm2 4h-2v2h2V9z" clipRule="evenodd" />
            </svg>
          ),
        };
      default:
        return {
          bg: 'bg-blue-500/10 text-blue-300 border-blue-500/25',
          icon: (
            <svg className="w-3.5 h-3.5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
            </svg>
          ),
        };
    }
  };

  const workplaceBadge = getWorkplaceBadge(job.workplaceType);

  return (
    <div
      className="rounded-2xl border border-white/[0.08] hover:border-indigo-500/35 transition-all duration-200 hover:shadow-[0_10px_30px_rgba(99,102,241,0.08)] hover:-translate-y-0.5 group"
      style={{
        background: 'linear-gradient(145deg, rgba(99,102,241,0.02), rgba(15,23,42,0.85))',
        backdropFilter: 'blur(16px)',
      }}
    >
      <div className="p-5 sm:p-6">
        <div
          className={`flex ${
            layout === 'grid'
              ? 'flex-col gap-4'
              : 'flex-col lg:flex-row lg:items-center justify-between gap-4'
          }`}
        >
          {/* Main Job Info Section */}
          <div className="flex items-start gap-3.5 flex-1 min-w-0">
            {/* Company Avatar */}
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500/20 via-purple-500/20 to-blue-500/20 border border-white/[0.1] text-indigo-200 flex items-center justify-center font-bold text-sm shrink-0 overflow-hidden shadow-sm group-hover:scale-105 transition-transform">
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
            <div className="space-y-1.5 flex-1 min-w-0">
              {/* Company & Hiring Pill */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold text-slate-300">
                  {companyName}
                </span>

                {companyIndustry && (
                  <span className="text-[0.65rem] font-medium px-2 py-0.5 rounded-full bg-white/[0.04] text-slate-400 border border-white/[0.06]">
                    {companyIndustry}
                  </span>
                )}

                <span className="inline-flex items-center gap-1.5 text-[0.62rem] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400"></span>
                  </span>
                  Hiring
                </span>
              </div>

              {/* Job Title Link */}
              <Link
                to={`/jobs/${job._id}`}
                className="text-base sm:text-lg font-bold text-white tracking-tight hover:text-indigo-300 transition-colors block leading-snug"
              >
                {job.title}
              </Link>

              {/* Badges / Highlights */}
              <div className="flex items-center gap-2 flex-wrap pt-0.5 text-xs">
                {/* Workplace */}
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg font-semibold border ${workplaceBadge.bg}`}
                >
                  {workplaceBadge.icon}
                  <span>{job.workplaceType}</span>
                </span>

                {/* Location */}
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg font-medium bg-white/[0.04] border border-white/[0.06] text-slate-300">
                  <svg className="w-3 h-3 text-slate-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                  </svg>
                  <span>{job.location}</span>
                </span>

                {/* Employment Type */}
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg font-medium bg-white/[0.04] border border-white/[0.06] text-slate-300">
                  <svg className="w-3 h-3 text-slate-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                  </svg>
                  <span>{job.employmentType}</span>
                </span>

                {/* Experience */}
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg font-medium bg-white/[0.04] border border-white/[0.06] text-slate-300">
                  <span>{job.experienceLevel}</span>
                </span>

                {/* Salary */}
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg font-bold bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                  <span>💰 {salaryText}</span>
                </span>
              </div>

              {/* Skills Tags List */}
              {job.skills && job.skills.length > 0 && (
                <div className="flex items-center gap-1.5 flex-wrap pt-1">
                  {job.skills.slice(0, 6).map((skill, idx) => (
                    <span
                      key={idx}
                      className="text-[0.68rem] font-medium px-2 py-0.5 rounded-md bg-indigo-500/[0.08] text-indigo-300 border border-indigo-500/20"
                    >
                      {skill}
                    </span>
                  ))}
                  {job.skills.length > 6 && (
                    <span className="text-[0.65rem] text-slate-400">
                      +{job.skills.length - 6} more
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
                ? 'items-center justify-between pt-3 border-t border-white/[0.06]'
                : 'flex-row lg:flex-col items-center lg:items-end justify-between lg:justify-center gap-2 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-white/[0.06]'
            }`}
          >
            {postedDate && (
              <span className="text-[0.7rem] text-slate-400">
                Posted {postedDate}
              </span>
            )}

            <div className="flex items-center gap-2">
              <Link
                to={`/jobs/${job._id}`}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] transition-all cursor-pointer whitespace-nowrap"
              >
                Details
              </Link>
              {isApplied ? (
                <span
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 whitespace-nowrap"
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
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/25 hover:shadow-indigo-600/40 transition-all cursor-pointer whitespace-nowrap group/btn"
                  >
                    <span>Apply</span>
                    <svg className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" viewBox="0 0 20 20" fill="currentColor">
                      <path
                        fillRule="evenodd"
                        d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </Link>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserJobCard;
