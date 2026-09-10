import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'compact' | 'flat' | 'panel';
  hoverable?: boolean;
  className?: string;
  children: React.ReactNode;
}

const VARIANT_STYLES = {
  panel: 'rounded-3xl border border-slate-800/80 bg-slate-900/70 p-6 shadow-2xl shadow-black/20',
  default: 'rounded-2xl border border-slate-800/80 bg-slate-900/70 p-4 sm:p-5 shadow-xl shadow-black/20',
  compact: 'rounded-2xl border border-slate-800/80 bg-slate-900/70 p-3.5 sm:p-4 shadow-lg shadow-black/10',
  flat: 'rounded-xl border border-slate-800 bg-slate-950/60 p-3 sm:p-3.5',
};

export const Card: React.FC<CardProps> = ({
  variant = 'default',
  hoverable = false,
  className = '',
  children,
  ...props
}) => {
  return (
    <div
      className={`${VARIANT_STYLES[variant]} transition-all ${
        hoverable ? 'hover:border-slate-600 hover:bg-slate-900/90' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
