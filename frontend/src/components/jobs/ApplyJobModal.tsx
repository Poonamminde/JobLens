import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../../hooks/useAuth';
import { applyToJobPost, type JobPost, type CompanySummary } from '../../api/jobPostApi';

interface ApplyJobModalProps {
  isOpen: boolean;
  onClose: () => void;
  job: JobPost;
  onSuccess: () => void;
}

export const ApplyJobModal: React.FC<ApplyJobModalProps> = ({
  isOpen,
  onClose,
  job,
  onSuccess,
}) => {
  const { user } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setError(null);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const company =
    typeof job.companyId === 'object' && job.companyId !== null
      ? (job.companyId as CompanySummary)
      : null;
  const companyName = company?.companyName || 'Verified Company';

  const salaryText =
    job.salaryMin !== undefined && job.salaryMax !== undefined
      ? `${job.salaryCurrency} ${job.salaryMin.toLocaleString()} – ${job.salaryMax.toLocaleString()}`
      : job.salaryMin !== undefined
      ? `From ${job.salaryCurrency} ${job.salaryMin.toLocaleString()}`
      : job.salaryMax !== undefined
      ? `Up to ${job.salaryCurrency} ${job.salaryMax.toLocaleString()}`
      : 'Competitive Salary';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      setSubmitting(true);
      await applyToJobPost(job._id);
      onSuccess();
      onClose();
    } catch (err) {
      console.error('Failed to submit application:', err);
      setError(err instanceof Error ? err.message : 'Failed to submit application');
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 overflow-y-auto custom-scrollbar">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity animate-fadeIn"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div
        className="relative w-full max-w-md rounded-2xl border border-white/[0.1] bg-slate-950/95 shadow-2xl overflow-hidden flex flex-col my-auto z-10 animate-scaleUp"
        style={{
          boxShadow: '0 25px 60px -15px rgba(0,0,0,0.8), 0 0 50px rgba(99, 102, 241, 0.15)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="p-4 sm:p-4.5 border-b border-white/[0.08] bg-slate-900/60 backdrop-blur-md flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
              </svg>
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">
                Apply for Position
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Submit your application to {companyName}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/[0.08] text-slate-400 hover:text-white flex items-center justify-center transition-all cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Content Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-4.5 space-y-3.5">
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium">
              {error}
            </div>
          )}

          {/* Job Info Summary Box */}
          <div className="p-3 rounded-xl bg-slate-900/80 border border-white/[0.06] space-y-2">
            <h3 className="text-sm font-bold text-white tracking-tight">
              {job.title}
            </h3>
            <div className="flex items-center gap-2.5 text-xs text-slate-400 flex-wrap">
              <span className="font-semibold text-slate-200">{companyName}</span>
              <span>•</span>
              <span>📍 {job.location}</span>
              <span>•</span>
              <span>💼 {job.workplaceType}</span>
              <span>•</span>
              <span className="text-emerald-400 font-semibold">{salaryText}</span>
            </div>
          </div>

          {/* Candidate Profile Details */}
          <div className="p-3 rounded-xl bg-indigo-950/20 border border-indigo-500/20 space-y-2">
            <span className="text-[0.68rem] font-bold uppercase tracking-wider text-indigo-300">
              Applying As
            </span>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-500/20 text-indigo-200 font-bold text-xs flex items-center justify-center uppercase shrink-0">
                {user?.name?.slice(0, 2) || 'ME'}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">{user?.name || 'Candidate'}</p>
                <p className="text-[0.72rem] text-slate-400 truncate">{user?.email}</p>
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            By confirming, your profile will be shared with the recruiting team at <strong>{companyName}</strong>. You will be able to track this application in your application dashboard.
          </p>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/[0.08]">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] transition-all cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-1.5 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 transition-all shadow-md shadow-indigo-600/30 cursor-pointer disabled:opacity-50 flex items-center gap-2 active:scale-95"
            >
              {submitting ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Submitting…</span>
                </>
              ) : (
                <span>Confirm Application</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};

export default ApplyJobModal;
