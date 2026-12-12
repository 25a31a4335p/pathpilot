import { cn } from '@/utils/cn';

interface ProgressBarProps {
  value: number;
  max?: number;
  tone?: 'plum' | 'teal' | 'orange' | 'gold';
  className?: string;
}

const FILL_MAP = {
  plum: 'bg-plum-800',
  teal: 'bg-teal-700',
  orange: 'bg-orange-600',
  gold: 'bg-gold-600',
};

export function ProgressBar({ value, max = 100, tone = 'teal', className }: ProgressBarProps) {
  const pct = Math.max(0, Math.min(100, Math.round((value / max) * 100)));
  return (
    <div
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn('h-2 w-full overflow-hidden rounded-full bg-cream-200', className)}
    >
      <div
        className={cn('h-full rounded-full transition-all duration-300', FILL_MAP[tone])}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
