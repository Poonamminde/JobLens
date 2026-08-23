import React from 'react';
import type { JobPostStatus } from '../../../api/jobPostApi';

interface RecruiterJobFilterBarProps {
  statusFilter: 'all' | JobPostStatus;
  onStatusChange: (status: 'all' | JobPostStatus) => void;
  totalCount: number;
  activeCount: number;
  draftCount: number;
  closedCount: number;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export const RecruiterJobFilterBar: React.FC<RecruiterJobFilterBarProps> = ({
  statusFilter,
  onStatusChange,
  totalCount,
  activeCount,
  draftCount,
  closedCount,
  searchQuery,
  onSearchChange,
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      {/* Status Filter Tabs */}
      <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-white/[0.04] border border-white/[0.08] flex-wrap">
        <button
          type="button"
          onClick={() => onStatusChange('all')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
            statusFilter === 'all'
              ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
          }`}
        >
          All ({totalCount})
        </button>

        <button
          type="button"
          onClick={() => onStatusChange('active')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
            statusFilter === 'active'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              : 'text-slate-400 hover:text-emerald-300 hover:bg-white/[0.04]'
          }`}
        >
          <span>Active</span>
          <span className="px-1.5 py-0.2 rounded-full text-[0.65rem] bg-emerald-500/20 text-emerald-200">
            {activeCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onStatusChange('draft')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
            statusFilter === 'draft'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              : 'text-slate-400 hover:text-amber-300 hover:bg-white/[0.04]'
          }`}
        >
          <span>Draft</span>
          <span className="px-1.5 py-0.2 rounded-full text-[0.65rem] bg-amber-500/20 text-amber-200">
            {draftCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onStatusChange('closed')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
            statusFilter === 'closed'
              ? 'bg-white/[0.12] text-white border border-white/[0.15]'
              : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
          }`}
        >
          <span>Closed</span>
          <span className="px-1.5 py-0.2 rounded-full text-[0.65rem] bg-slate-700 text-slate-300">
            {closedCount}
          </span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative min-w-[220px]">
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
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by title, location, skills..."
          className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900/80 border border-white/[0.08] focus:border-purple-500 focus:outline-none text-xs text-white placeholder-slate-500"
        />
      </div>
    </div>
  );
};

export default RecruiterJobFilterBar;

