import { useState, useEffect, useCallback } from 'react';
import {
  fetchRecruiterRequests,
  updateRecruiterRequestStatus,
  type RecruiterRequestItem,
} from '../api/companyApi';

export default function RecruiterRequestsManager() {
  const [requests, setRequests] = useState<RecruiterRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const loadRequests = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchRecruiterRequests();
      setRequests(data || []);
    } catch (err) {
      console.error('Failed to load recruiter requests:', err);
      setMessage({
        text: err instanceof Error ? err.message : 'Failed to load recruiter requests',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  const handleAction = async (requestId: string, status: 'approved' | 'rejected', recruiterName: string) => {
    setMessage(null);
    setActionLoadingId(requestId);

    try {
      const updated = await updateRecruiterRequestStatus(requestId, status);
      setRequests((prev) =>
        prev.map((r) => (r._id === requestId ? { ...r, ...updated, status } : r))
      );
      setMessage({
        text:
          status === 'approved'
            ? `✓ Recruiter "${recruiterName}" has been approved! They now represent your company.`
            : `✕ Request from "${recruiterName}" has been declined.`,
        type: 'success',
      });
    } catch (err) {
      setMessage({
        text: err instanceof Error ? err.message : `Failed to ${status} recruiter request`,
        type: 'error',
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  const pendingCount = requests.filter((r) => r.status === 'pending').length;
  const approvedCount = requests.filter((r) => r.status === 'approved').length;
  const rejectedCount = requests.filter((r) => r.status === 'rejected').length;

  const filteredRequests = requests.filter((r) => {
    if (filter === 'all') return true;
    return r.status === filter;
  });

  return (
    <div
      className="rounded-3xl p-6 sm:p-8 border border-white/[0.08]"
      style={{
        background: 'linear-gradient(145deg, rgba(15,23,42,0.7), rgba(13,17,23,0.85))',
        backdropFilter: 'blur(20px)',
        boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
      }}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-6 border-b border-white/[0.08]">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20 flex items-center justify-center shrink-0">
              <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" />
              </svg>
            </div>
            <h2 className="text-lg font-bold text-white tracking-tight">
              Recruiter Approval Requests
            </h2>
            {pendingCount > 0 && (
              <span className="text-[0.68rem] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse">
                {pendingCount} Pending
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400">
            Review and approve recruiters requesting to represent your company on JobLens.
          </p>
        </div>

        <button
          onClick={() => void loadRequests()}
          disabled={loading}
          className="self-start sm:self-auto flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-semibold text-slate-300 hover:text-white transition-all cursor-pointer disabled:opacity-50"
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
      </div>

      {/* Status Message */}
      {message && (
        <div
          className={`mb-6 p-4 rounded-2xl flex items-center justify-between gap-3 text-xs font-medium border animate-fadeIn ${
            message.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-red-500/10 border-red-500/30 text-red-300'
          }`}
        >
          <span>{message.text}</span>
          <button
            onClick={() => setMessage(null)}
            className="text-slate-400 hover:text-white text-xs font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1">
        <button
          onClick={() => setFilter('all')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            filter === 'all'
              ? 'bg-white/[0.12] text-white border border-white/[0.15]'
              : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]'
          }`}
        >
          All ({requests.length})
        </button>
        <button
          onClick={() => setFilter('pending')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
            filter === 'pending'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              : 'text-slate-400 hover:text-amber-300 hover:bg-white/[0.04]'
          }`}
        >
          <span>Pending</span>
          <span className="px-1.5 py-0.2 rounded-full text-[0.65rem] bg-amber-500/20 text-amber-200">
            {pendingCount}
          </span>
        </button>
        <button
          onClick={() => setFilter('approved')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
            filter === 'approved'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              : 'text-slate-400 hover:text-emerald-300 hover:bg-white/[0.04]'
          }`}
        >
          <span>Approved</span>
          <span className="px-1.5 py-0.2 rounded-full text-[0.65rem] bg-emerald-500/20 text-emerald-200">
            {approvedCount}
          </span>
        </button>
        <button
          onClick={() => setFilter('rejected')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
            filter === 'rejected'
              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
              : 'text-slate-400 hover:text-rose-300 hover:bg-white/[0.04]'
          }`}
        >
          <span>Declined</span>
          <span className="px-1.5 py-0.2 rounded-full text-[0.65rem] bg-rose-500/20 text-rose-200">
            {rejectedCount}
          </span>
        </button>
      </div>

      {/* Requests List */}
      {loading ? (
        <div className="py-12 text-center text-slate-400 text-xs flex flex-col items-center justify-center gap-3">
          <div className="w-7 h-7 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
          <span>Loading recruiter requests…</span>
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="py-12 text-center border border-dashed border-white/[0.08] rounded-2xl p-6">
          <div className="w-12 h-12 rounded-2xl bg-white/[0.03] text-slate-500 flex items-center justify-center mx-auto mb-3">
            <svg className="w-6 h-6" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
            </svg>
          </div>
          <h3 className="text-sm font-bold text-slate-300 mb-1">
            {filter === 'all'
              ? 'No Recruiter Requests Yet'
              : `No ${filter} requests`}
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            {filter === 'all'
              ? 'When recruiters select your company from the dropdown during sign-up or profile update, their access requests will appear here for your approval.'
              : `There are currently no requests marked as "${filter}".`}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredRequests.map((req) => {
            const recruiter = req.recruiterId;
            const recruiterName = recruiter?.name || 'Recruiter';
            const recruiterEmail = recruiter?.email || 'No email';
            const initials = recruiterName
              .split(' ')
              .map((n) => n[0])
              .join('')
              .toUpperCase()
              .slice(0, 2);

            const isOperating = actionLoadingId === req._id;

            return (
              <div
                key={req._id}
                className="p-4 sm:p-5 rounded-2xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/[0.06] hover:border-white/[0.12] transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                {/* Recruiter Details */}
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-purple-500/20 to-indigo-500/20 text-purple-300 border border-purple-500/30 flex items-center justify-center font-bold text-sm shrink-0">
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm font-bold text-slate-100 truncate">
                        {recruiterName}
                      </h4>
                      <span
                        className={`text-[0.65rem] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          req.status === 'approved'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : req.status === 'rejected'
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        }`}
                      >
                        {req.status === 'approved'
                          ? '✓ Approved'
                          : req.status === 'rejected'
                          ? '✕ Declined'
                          : '⏳ Pending Review'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 truncate mt-0.5">
                      {recruiterEmail}
                    </p>
                    <p className="text-[0.7rem] text-slate-500 mt-0.5">
                      Requested:{' '}
                      {req.requestedAt
                        ? new Date(req.requestedAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })
                        : 'Recently'}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                  {req.status === 'pending' && (
                    <>
                      <button
                        onClick={() => void handleAction(req._id, 'approved', recruiterName)}
                        disabled={isOperating}
                        className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 active:scale-95 transition-all shadow-md shadow-emerald-600/20 cursor-pointer disabled:opacity-50"
                      >
                        {isOperating ? (
                          <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                        ) : (
                          <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                        <span>Approve</span>
                      </button>

                      <button
                        onClick={() => void handleAction(req._id, 'rejected', recruiterName)}
                        disabled={isOperating}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-300 hover:text-white bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 transition-all cursor-pointer disabled:opacity-50"
                      >
                        {isOperating ? (
                          <span className="w-3.5 h-3.5 border-2 border-rose-400/40 border-t-rose-400 rounded-full animate-spin" />
                        ) : (
                          <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                          </svg>
                        )}
                        <span>Decline</span>
                      </button>
                    </>
                  )}

                  {req.status === 'approved' && (
                    <button
                      onClick={() => void handleAction(req._id, 'rejected', recruiterName)}
                      disabled={isOperating}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-rose-300 bg-white/[0.03] hover:bg-rose-500/10 border border-white/[0.08] hover:border-rose-500/30 transition-all cursor-pointer disabled:opacity-50"
                    >
                      {isOperating ? 'Revoking…' : 'Revoke Access'}
                    </button>
                  )}

                  {req.status === 'rejected' && (
                    <button
                      onClick={() => void handleAction(req._id, 'approved', recruiterName)}
                      disabled={isOperating}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 transition-all cursor-pointer disabled:opacity-50"
                    >
                      {isOperating ? 'Approving…' : 'Re-Approve'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

