import React from 'react';
import type { WorkplaceType, JobEmploymentType, ExperienceLevel } from '../../api/jobPostApi';

const WORKPLACE_OPTIONS: { label: string; value: WorkplaceType }[] = [
  { label: 'Remote', value: 'Remote' },
  { label: 'Hybrid', value: 'Hybrid' },
  { label: 'On-site', value: 'On-site' },
];

const EMPLOYMENT_OPTIONS: JobEmploymentType[] = [
  'Full-time',
  'Part-time',
  'Contract',
  'Internship',
];

const EXPERIENCE_OPTIONS: ExperienceLevel[] = [
  'Entry Level',
  'Mid Level',
  'Senior Level',
  'Lead',
  'Executive',
];

interface UserJobFiltersProps {
  search: string;
  onSearchChange: (val: string) => void;
  workplaceType: string;
  onWorkplaceChange: (val: string) => void;
  employmentType: string;
  onEmploymentChange: (val: string) => void;
  experienceLevel: string;
  onExperienceChange: (val: string) => void;
  totalCount?: number;
  onReset: () => void;
  viewMode: 'list' | 'grid';
  onViewModeChange: (mode: 'list' | 'grid') => void;
}

export const UserJobFilters: React.FC<UserJobFiltersProps> = ({
  search,
  onSearchChange,
  workplaceType,
  onWorkplaceChange,
  employmentType,
  onEmploymentChange,
  experienceLevel,
  onExperienceChange,
  totalCount: _totalCount,
  onReset,
  viewMode,
  onViewModeChange,
}) => {
  const activeFiltersCount =
    (search ? 1 : 0) +
    (workplaceType ? 1 : 0) +
    (employmentType ? 1 : 0) +
    (experienceLevel ? 1 : 0);

  return (
    <div className="space-y-2.5">
      {/* Resume Builder-styled toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Search Input Box */}
        <div className="relative flex-1 min-w-[220px]">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none">
            <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                clipRule="evenodd"
              />
            </svg>
          </span>

          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search roles, companies, skills, locations..."
            className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-800 bg-slate-950/70 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-indigo-400 transition-all"
          />

          {search && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center text-[10px] transition-colors cursor-pointer"
              title="Clear search"
            >
              ✕
            </button>
          )}
        </div>

        {/* Workplace Dropdown */}
        <div className="relative shrink-0">
          <select
            value={workplaceType}
            onChange={(e) => onWorkplaceChange(e.target.value)}
            className={`appearance-none pl-3 pr-7 py-2 rounded-xl border text-xs transition-all cursor-pointer outline-none focus:border-indigo-400 ${
              workplaceType
                ? 'border-indigo-500/70 bg-indigo-950/60 text-indigo-300'
                : 'border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700'
            }`}
          >
            <option value="" className="bg-slate-950 text-slate-300">All Workplaces</option>
            {WORKPLACE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-slate-950 text-white">
                {opt.label}
              </option>
            ))}
          </select>
          <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none">
            <svg className="w-3 h-3" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </span>
        </div>

        {/* Employment Dropdown */}
        <div className="relative shrink-0">
          <select
            value={employmentType}
            onChange={(e) => onEmploymentChange(e.target.value)}
            className={`appearance-none pl-3 pr-7 py-2 rounded-xl border text-xs transition-all cursor-pointer outline-none focus:border-indigo-400 ${
              employmentType
                ? 'border-indigo-500/70 bg-indigo-950/60 text-indigo-300'
                : 'border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700'
            }`}
          >
            <option value="" className="bg-slate-950 text-slate-300">All Employment</option>
            {EMPLOYMENT_OPTIONS.map((opt) => (
              <option key={opt} value={opt} className="bg-slate-950 text-white">
                {opt}
              </option>
            ))}
          </select>
          <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none">
            <svg className="w-3 h-3" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </span>
        </div>

        {/* Experience Dropdown */}
        <div className="relative shrink-0">
          <select
            value={experienceLevel}
            onChange={(e) => onExperienceChange(e.target.value)}
            className={`appearance-none pl-3 pr-7 py-2 rounded-xl border text-xs transition-all cursor-pointer outline-none focus:border-indigo-400 ${
              experienceLevel
                ? 'border-indigo-500/70 bg-indigo-950/60 text-indigo-300'
                : 'border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700'
            }`}
          >
            <option value="" className="bg-slate-950 text-slate-300">All Experience</option>
            {EXPERIENCE_OPTIONS.map((opt) => (
              <option key={opt} value={opt} className="bg-slate-950 text-white">
                {opt}
              </option>
            ))}
          </select>
          <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none">
            <svg className="w-3 h-3" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </span>
        </div>

        {/* Reset Button (only if active) */}
        {activeFiltersCount > 0 && (
          <button
            type="button"
            onClick={onReset}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-medium text-rose-300 hover:text-white bg-rose-950/40 hover:bg-rose-900/50 border border-rose-900/50 transition-all cursor-pointer shrink-0"
            title="Reset all filters"
          >
            <svg className="w-3 h-3" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
            <span>Reset</span>
          </button>
        )}

        {/* View Mode Toggle */}
        <div className="flex items-center gap-1 p-1 rounded-xl border border-slate-800 bg-slate-950/80 shrink-0 ml-auto">
          <button
            type="button"
            onClick={() => onViewModeChange('list')}
            title="List View"
            className={`p-1.5 rounded-lg transition-all cursor-pointer ${
              viewMode === 'list'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange('grid')}
            title="Grid View"
            className={`p-1.5 rounded-lg transition-all cursor-pointer ${
              viewMode === 'grid'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
          </button>
        </div>
      </div>
      
      {/* Active Filter Chips */}
      {activeFiltersCount > 0 && (
        <div className="flex items-center gap-1.5 flex-wrap text-[11px] pt-1">
          <span className="text-indigo-400 text-[10px] font-semibold uppercase tracking-wider mr-1">Active:</span>
          {search && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-950/80 px-2.5 py-1 text-[11px] text-slate-200">
              <span>"{search}"</span>
              <button type="button" onClick={() => onSearchChange('')} className="hover:text-white transition-colors cursor-pointer text-slate-400">✕</button>
            </span>
          )}
          {workplaceType && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-950/80 px-2.5 py-1 text-[11px] text-slate-200">
              <span>{workplaceType}</span>
              <button type="button" onClick={() => onWorkplaceChange('')} className="hover:text-white transition-colors cursor-pointer text-slate-400">✕</button>
            </span>
          )}
          {employmentType && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-950/80 px-2.5 py-1 text-[11px] text-slate-200">
              <span>{employmentType}</span>
              <button type="button" onClick={() => onEmploymentChange('')} className="hover:text-white transition-colors cursor-pointer text-slate-400">✕</button>
            </span>
          )}
          {experienceLevel && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-950/80 px-2.5 py-1 text-[11px] text-slate-200">
              <span>{experienceLevel}</span>
              <button type="button" onClick={() => onExperienceChange('')} className="hover:text-white transition-colors cursor-pointer text-slate-400">✕</button>
            </span>
          )}
          <button type="button" onClick={onReset} className="text-[11px] text-slate-400 hover:text-white font-medium transition-colors cursor-pointer ml-1">Clear all</button>
        </div>
      )}
    </div>
  );
};

export default UserJobFilters;
