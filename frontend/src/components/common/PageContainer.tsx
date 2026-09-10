import React from 'react';

interface PageContainerProps {
  children: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  className?: string;
}

const MAX_WIDTH_MAP = {
  sm: 'max-w-2xl',
  md: 'max-w-4xl',
  lg: 'max-w-7xl',
  xl: 'max-w-[1440px]',
  full: 'max-w-full',
};

export const PageContainer: React.FC<PageContainerProps> = ({
  children,
  maxWidth = 'full',
  className = '',
}) => {
  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_80%_40%_at_50%_-20%,rgba(99,102,241,0.14),transparent_60%),#030712] px-6 py-4 text-slate-100">
      <div className={`${MAX_WIDTH_MAP[maxWidth]} mx-auto space-y-4 ${className}`}>
        {children}
      </div>
    </div>
  );
};

export default PageContainer;
