import React from 'react';
import { cn } from '@/utils/cn';

type BadgeTone = 'neutral' | 'plum' | 'teal' | 'orange' | 'gold' | 'charcoal';

interface BadgeProps {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-cream-200 text-charcoal-700 border-cream-300',
  plum: 'bg-plum-100 text-plum-800 border-plum-700/20',
  teal: 'bg-teal-100 text-teal-800 border-teal-700/20',
  orange: 'bg-orange-100 text-orange-700 border-orange-600/25',
  gold: 'bg-gold-100 text-gold-700 border-gold-600/25',
  charcoal: 'bg-charcoal-900 text-cream-50 border-charcoal-900',
};

export function Badge({ children, tone = 'neutral', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        TONE_CLASSES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
