interface Props {
  jobTitle: string;
  companyName: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading: boolean;
}

export default function WithdrawConfirmModal({
  jobTitle,
  companyName,
  onConfirm,
  onCancel,
  loading,
}: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onCancel}>
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

      {/* Dialog */}
      <div
        className="relative z-10 w-full max-w-sm rounded-2xl p-6 animate-card-in"
        style={{
          background: 'rgba(13,17,23,0.95)',
          border: '1px solid rgba(248,113,113,0.25)',
          backdropFilter: 'blur(20px)',
          boxShadow: '0 20px 60px rgba(0,0,0,0.6), 0 0 40px rgba(248,113,113,0.08)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Warning Icon */}
        <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mx-auto mb-4">
          <svg className="w-6 h-6 text-rose-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>

        <h2 className="text-lg font-bold text-slate-100 text-center mb-1">
          Withdraw Application?
        </h2>
        <p className="text-xs text-slate-400 text-center mb-6 leading-relaxed">
          Are you sure you want to withdraw your application for{' '}
          <strong className="text-slate-200">{jobTitle}</strong> at{' '}
          <strong className="text-slate-200">{companyName}</strong>? This will notify the recruiter and remove your application from their pipeline.
        </p>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="flex-1 py-2 rounded-xl text-sm font-medium text-slate-200 border border-slate-700 bg-slate-950/70 hover:bg-slate-900 hover:border-slate-600 transition-all cursor-pointer"
          >
            Keep Application
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 py-2 rounded-xl text-sm font-medium text-white flex items-center justify-center gap-2 disabled:opacity-60 transition-all cursor-pointer bg-rose-600 hover:bg-rose-500 shadow-md shadow-rose-600/20"
          >
            {loading ? <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin-btn" /> : null}
            {loading ? 'Withdrawing…' : 'Withdraw'}
          </button>
        </div>
      </div>
    </div>
  );
}
