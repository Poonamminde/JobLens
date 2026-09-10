import React from 'react';

export type BadgeVariant =
  | 'indigo'
  | 'emerald'
  | 'amber'
  | 'rose'
  | 'purple'
  | 'blue'
  | 'neutral';

export type BadgeSize = 'xs' | 'sm';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
  dotColor?: string;
  className?: string;
  children: React.ReactNode;
}

const VARIANT_STYLES: Record<BadgeVariant, { badge: string; dot: string }> = {
  indigo: {
    badge: 'bg-indigo-950/70 text-indigo-300 border-indigo-800/80',
    dot: 'bg-indigo-400',
  },
  emerald: {
    badge: 'bg-emerald-950/70 text-emerald-300 border-emerald-800/80',
    dot: 'bg-emerald-400',
  },
  amber: {
    badge: 'bg-amber-950/70 text-amber-300 border-amber-800/80',
    dot: 'bg-amber-400',
  },
  rose: {
    badge: 'bg-rose-950/70 text-rose-300 border-rose-800/80',
    dot: 'bg-rose-400',
  },
  purple: {
    badge: 'bg-violet-950/70 text-violet-300 border-violet-800/80',
    dot: 'bg-purple-400',
  },
  blue: {
    badge: 'bg-sky-950/70 text-sky-300 border-sky-800/80',
    dot: 'bg-sky-400',
  },
  neutral: {
    badge: 'bg-slate-950/80 text-slate-300 border-slate-700/70',
    dot: 'bg-slate-400',
  },
};

const SIZE_STYLES: Record<BadgeSize, string> = {
  xs: 'text-[11px] px-2.5 py-0.5 rounded-full font-medium',
  sm: 'text-xs px-3 py-1 rounded-full font-medium',
};

export const Badge: React.FC<BadgeProps> = ({
  variant = 'neutral',
  size = 'xs',
  dot = false,
  dotColor,
  className = '',
  children,
  ...props
}) => {
  const styles = VARIANT_STYLES[variant];
  return (
    <span
      className={`inline-flex items-center gap-1.5 border border-solid ${styles.badge} ${SIZE_STYLES[size]} ${className}`}
      {...props}
    >
      {dot && (
        <span
          className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor || styles.dot}`}
        />
      )}
      {children}
    </span>
  );
};

export default Badge;
