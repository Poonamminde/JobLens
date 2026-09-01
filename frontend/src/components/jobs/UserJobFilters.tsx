import React from 'react';
import type { WorkplaceType, JobEmploymentType, ExperienceLevel } from '../../api/jobPostApi';

const WORKPLACE_OPTIONS: { label: string; value: WorkplaceType; icon: React.ReactNode }[] = [
  {
    label: 'Remote',
    value: 'Remote',
    icon: (
      <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M4.083 9h1.946c.089-1.546.383-2.97.837-4.118A6.004 6.004 0 004.083 9zM10 2a8 8 0 100 16 8 8 0 000-16zm0 2c-.076 0-.232.032-.465.262-.238.234-.497.623-.737 1.182-.389.907-.673 2.142-.766 3.556h3.936c-.093-1.414-.377-2.649-.766-3.556-.24-.56-.5-.948-.737-1.182C10.232 4.032 10.076 4 10 4zm3.971 5c-.089-1.546-.383-2.97-.837-4.118A6.004 6.004 0 0115.917 9h-1.946zm-8.888 2H3.137a6.004 6.004 0 002.784 4.118c-.454-1.147-.748-2.572-.837-4.118zm2.149 0c.093 1.414.377 2.649.766 3.556.24.56.5.948.737 1.182.233.23.389.262.465.262.076 0 .232-.032.465-.262.238-.234.498-.623.737-1.182.389-.907.673-2.142.766-3.556H7.232zm6.685 0c-.089 1.546-.383 2.97-.837 4.118A6.004 6.004 0 0016.863 11h-1.946z" clipRule="evenodd" />
      </svg>
    ),
  },
  {
    label: 'Hybrid',
    value: 'Hybrid',
    icon: (
      <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a1 1 0 110 2h-3a1 1 0 01-1-1v-2a1 1 0 00-1-1H9a1 1 0 00-1 1v2a1 1 0 01-1 1H4a1 1 0 110-2V4zm3 1h2v2H7V5zm2 4H7v2h2V9zm2-4h2v2h-2V5zm2 4h-2v2h2V9z" clipRule="evenodd" />
      </svg>
    ),
  },
  {
    label: 'On-site',
    value: 'On-site',
    icon: (
      <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
      </svg>
    ),
  },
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
  totalCount: number;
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
    <div className="space-y-3">
      {/* Top Search Input & Controls Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        {/* Search Input Box */}
        <div className="relative flex-1 group">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-400 transition-colors pointer-events-none">
            <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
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
            placeholder="Search by job title, company name, skill, or location..."
            className="w-full pl-10 pr-9 py-2 rounded-xl bg-slate-900/90 border border-white/[0.08] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/15 transition-all shadow-inner"
          />

          {search && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-slate-400 hover:text-white flex items-center justify-center text-xs transition-colors cursor-pointer"
              title="Clear search"
            >
              ✕
            </button>
          )}
        </div>

        {/* View Mode Toggle (List / Grid) */}
        <div className="flex items-center gap-1 p-0.5 rounded-xl bg-white/[0.03] border border-white/[0.08] shrink-0 self-end sm:self-auto">
          <button
            type="button"
            onClick={() => onViewModeChange('list')}
            title="List View"
            className={`p-1.5 rounded-lg transition-all cursor-pointer ${
              viewMode === 'list'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
            }`}
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
                clipRule="evenodd"
              />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => onViewModeChange('grid')}
            title="Grid View"
            className={`p-1.5 rounded-lg transition-all cursor-pointer ${
              viewMode === 'grid'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
            }`}
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Filter Row: Workplace Switcher + Dropdowns */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        {/* Workplace Type Segmented Switcher */}
        <div className="flex items-center gap-1 p-0.5 rounded-xl bg-white/[0.03] border border-white/[0.08] overflow-x-auto max-w-full">
          <button
            type="button"
            onClick={() => onWorkplaceChange('')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              workplaceType === ''
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            All Workplaces
          </button>

          {WORKPLACE_OPTIONS.map((opt) => {
            const isSelected = workplaceType === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onWorkplaceChange(isSelected ? '' : opt.value)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                <span>{opt.icon}</span>
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>

        {/* Dropdowns */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Employment Type */}
          <div className="relative">
            <select
              value={employmentType}
              onChange={(e) => onEmploymentChange(e.target.value)}
              className="appearance-none pl-3 pr-7 py-1.5 rounded-xl bg-slate-900/90 border border-white/[0.08] hover:border-white/[0.16] focus:border-indigo-500 focus:outline-none text-xs font-medium text-slate-300 transition-colors cursor-pointer"
            >
              <option value="" className="bg-slate-900 text-slate-300">
                All Employment Types
              </option>
              {EMPLOYMENT_OPTIONS.map((opt) => (
                <option key={opt} value={opt} className="bg-slate-900 text-white">
                  {opt}
                </option>
              ))}
            </select>
            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
              <svg className="w-3 h-3" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </span>
          </div>

          {/* Experience Level */}
          <div className="relative">
            <select
              value={experienceLevel}
              onChange={(e) => onExperienceChange(e.target.value)}
              className="appearance-none pl-3 pr-7 py-1.5 rounded-xl bg-slate-900/90 border border-white/[0.08] hover:border-white/[0.16] focus:border-indigo-500 focus:outline-none text-xs font-medium text-slate-300 transition-colors cursor-pointer"
            >
              <option value="" className="bg-slate-900 text-slate-300">
                All Experience Levels
              </option>
              {EXPERIENCE_OPTIONS.map((opt) => (
                <option key={opt} value={opt} className="bg-slate-900 text-white">
                  {opt}
                </option>
              ))}
            </select>
            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
              <svg className="w-3 h-3" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </span>
          </div>

          {/* Reset Filters */}
          {activeFiltersCount > 0 && (
            <button
              type="button"
              onClick={onReset}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-rose-300 hover:text-white bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 transition-all cursor-pointer"
            >
              <svg className="w-3 h-3" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Active Filter Chips */}
      {activeFiltersCount > 0 && (
        <div className="flex items-center gap-1.5 flex-wrap pt-0.5 text-xs">
          <span className="text-slate-400 text-[0.68rem] uppercase tracking-wider font-semibold mr-1">
            Active:
          </span>

          {search && (
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 text-xs">
              <span>"{search}"</span>
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="hover:text-white transition-colors"
              >
                ✕
              </button>
            </span>
          )}

          {workplaceType && (
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 text-xs">
              <span>{workplaceType}</span>
              <button
                type="button"
                onClick={() => onWorkplaceChange('')}
                className="hover:text-white transition-colors"
              >
                ✕
              </button>
            </span>
          )}

          {employmentType && (
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 text-xs">
              <span>{employmentType}</span>
              <button
                type="button"
                onClick={() => onEmploymentChange('')}
                className="hover:text-white transition-colors"
              >
                ✕
              </button>
            </span>
          )}

          {experienceLevel && (
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 text-xs">
              <span>{experienceLevel}</span>
              <button
                type="button"
                onClick={() => onExperienceChange('')}
                className="hover:text-white transition-colors"
              >
                ✕
              </button>
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default UserJobFilters;
