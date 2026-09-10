import React from 'react';
import { Link } from 'react-router-dom';

interface BackLinkProps {
  label: string;
  to: string;
}

interface PageHeaderProps {
  title: string;
  subtitle?: React.ReactNode;
  badge?: React.ReactNode;
  backTo?: BackLinkProps;
  rightAction?: React.ReactNode;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  badge,
  backTo,
  rightAction,
  className = '',
}) => {
  return (
    <div className={`space-y-1.5 pb-1 ${className}`}>
      {backTo && (
        <div className="mb-2">
          <Link
            to={backTo.to}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            <span>←</span>
            <span>{backTo.label}</span>
          </Link>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              {title}
            </h1>
            {badge && <div>{badge}</div>}
          </div>
          {subtitle && (
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5 max-w-2xl leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        {rightAction && (
          <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
            {rightAction}
          </div>
        )}
      </div>
    </div>
  );
};

export default PageHeader;
