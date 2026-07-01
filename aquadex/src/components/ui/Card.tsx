import React from 'react';

interface CardProps {
  children: React.ReactNode;
  title?: string;
  className?: string;
}

export const Card = ({ children, title, className = '' }: CardProps) => {
  return (
    <div className={`bg-white/80 dark:bg-slate-900/70 rounded-xl shadow-sm p-4 transition-colors ${className}`}>
      {title && (
        <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-3">
          {title}
        </h3>
      )}
      {children}
    </div>
  );
};