import React from 'react';

interface RecruiterJobStatsProps {
  totalJobs: number;
  activeCount: number;
  draftCount: number;
  closedCount: number;
}

export const RecruiterJobStats: React.FC<RecruiterJobStatsProps> = ({
  totalJobs,
  activeCount,
  draftCount,
  closedCount,
}) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6">
      <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
        <p className="text-[0.7rem] uppercase tracking-wider font-semibold text-slate-400">
          Total Postings
        </p>
        <p className="text-xl font-extrabold text-white mt-1">{totalJobs}</p>
      </div>

      <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
        <p className="text-[0.7rem] uppercase tracking-wider font-semibold text-emerald-300">
          Active Listings
        </p>
        <p className="text-xl font-extrabold text-emerald-300 mt-1">{activeCount}</p>
      </div>

      <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
        <p className="text-[0.7rem] uppercase tracking-wider font-semibold text-amber-300">
          Drafts
        </p>
        <p className="text-xl font-extrabold text-amber-300 mt-1">{draftCount}</p>
      </div>

      <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
        <p className="text-[0.7rem] uppercase tracking-wider font-semibold text-slate-400">
          Closed
        </p>
        <p className="text-xl font-extrabold text-slate-400 mt-1">{closedCount}</p>
      </div>
    </div>
  );
};

export default RecruiterJobStats;

