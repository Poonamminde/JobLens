import { Link } from 'react-router-dom';
import type { JobApplication, ApplicationStatus } from '../../types/jobApplication';
import { STATUS_STYLES, STATUSES } from '../../types/jobApplication';

interface Props {
  job: JobApplication;
  onEdit: (j: JobApplication) => void;
  onDelete: (j: JobApplication) => void;
  onStatusChange: (id: string, status: ApplicationStatus) => void;
}

export default function JobCard({ job, onEdit, onDelete, onStatusChange }: Props) {
  const style = STATUS_STYLES[job.status] || STATUS_STYLES['Saved'];

  return (
    <div className="rounded-2xl border border-slate-800/80 bg-slate-900/70 hover:border-slate-600 hover:bg-slate-900/90 shadow-xl shadow-black/10 transition-all p-3.5 sm:p-4 flex flex-col justify-between gap-3">
      {/* Top Header: Title & Company + Action Buttons */}
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <Link
              to={`/tracker/${job._id}`}
              className="text-sm sm:text-base font-semibold text-slate-100 hover:text-indigo-400 transition-colors block truncate"
            >
              {job.jobTitle}
            </Link>
            <p className="text-xs text-slate-400 font-medium truncate mt-0.5">
              {job.companyName}
            </p>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {job.jobUrl && (
              <a
                href={job.jobUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="Open original job posting"
                className="p-1 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-slate-800 transition-colors"
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z" />
                  <path d="M5 5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3a1 1 0 10-2 0v3H5V7h3a1 1 0 000-2H5z" />
                </svg>
              </a>
            )}
            <button
              type="button"
              onClick={() => onEdit(job)}
              title="Edit application"
              className="p-1 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => onDelete(job)}
              title="Delete application"
              className="p-1 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors cursor-pointer"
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

        {/* Details: Location, Type, Applied Date */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400 mt-2">
          <span>📍 {job.jobLocation}</span>
          <span>•</span>
          <span>{job.employmentType}</span>
          <span>•</span>
          <span>📅 {new Date(job.applicationDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
          {job.platformSource && (
            <>
              <span>•</span>
              <span className="text-slate-300 font-medium">{job.platformSource}</span>
            </>
          )}
        </div>

        {/* Salary (if present) */}
        {(job.salaryRange?.min || job.salaryRange?.max) && (
          <div className="mt-2">
            <span className="inline-block rounded-full border border-emerald-900/60 bg-emerald-950/50 px-2.5 py-0.5 text-xs text-emerald-300 font-medium">
              💰 {job.salaryRange.currency} {job.salaryRange.min ? job.salaryRange.min.toLocaleString() : ''}
              {job.salaryRange.min && job.salaryRange.max ? ' – ' : ''}
              {job.salaryRange.max ? job.salaryRange.max.toLocaleString() : ''}
            </span>
          </div>
        )}

        {/* Skills */}
        {job.skillsRequired && job.skillsRequired.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {job.skillsRequired.slice(0, 3).map((sk) => (
              <span
                key={sk}
                className="rounded-full border border-slate-700 bg-slate-950/80 px-2.5 py-0.5 text-xs text-slate-200"
              >
                {sk}
              </span>
            ))}
            {job.skillsRequired.length > 3 && (
              <span className="text-xs text-slate-500 py-0.5">
                +{job.skillsRequired.length - 3}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Footer: Status Selector + View Details */}
      <div className="flex items-center justify-between pt-2.5 border-t border-slate-800 gap-2">
        {/* Simple Status Selector */}
        <div className="relative">
          <select
            value={job.status}
            onChange={(e) => onStatusChange(job._id, e.target.value as ApplicationStatus)}
            className={`text-xs font-semibold py-1 px-2.5 pr-7 rounded-xl border border-slate-700 bg-slate-950/70 appearance-none cursor-pointer outline-none focus:border-indigo-400 transition-all ${style.text}`}
          >
            {STATUSES.map((st) => (
              <option key={st} value={st} className="bg-slate-950 text-white">
                {st}
              </option>
            ))}
          </select>
          <span className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
            <svg className="w-3 h-3" viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </span>
        </div>

        <Link
          to={`/tracker/${job._id}`}
          className="rounded-xl border border-slate-700 bg-slate-950/70 px-3 py-1 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-900 transition-all flex items-center gap-1"
        >
          Details →
        </Link>
      </div>
    </div>
  );
}
