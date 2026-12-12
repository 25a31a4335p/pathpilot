import React from 'react';
import { cn } from '@/utils/cn';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg';
  interactive?: boolean;
}

const PADDING_MAP = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6 sm:p-7',
};

export function Card({
  className,
  padding = 'md',
  interactive = false,
  children,
  ...rest
}: CardProps) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-cream-300 bg-cream-50 shadow-card',
        interactive && 'transition duration-150 hover:-translate-y-0.5 hover:border-plum-700/30 hover:shadow-elevated',
        PADDING_MAP[padding],
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
