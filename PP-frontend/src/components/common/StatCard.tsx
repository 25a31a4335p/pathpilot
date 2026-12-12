import React from 'react';
import { Card } from '@/components/ui/Card';

interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon?: React.ReactNode;
  accent?: 'plum' | 'teal' | 'orange' | 'gold';
}

const ACCENT_BG = {
  plum: 'bg-plum-100 text-plum-800',
  teal: 'bg-teal-100 text-teal-800',
  orange: 'bg-orange-100 text-orange-700',
  gold: 'bg-gold-100 text-gold-700',
};

export function StatCard({ label, value, hint, icon, accent = 'plum' }: StatCardProps) {
  return (
    <Card padding="md" className="flex items-start justify-between gap-3">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-charcoal-500">{label}</p>
        <p className="mt-1.5 text-2xl font-semibold text-charcoal-900 tabular-nums">{value}</p>
        {hint && <p className="mt-1 text-xs text-charcoal-600">{hint}</p>}
      </div>
      {icon && (
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${ACCENT_BG[accent]}`}>
          {icon}
        </div>
      )}
    </Card>
  );
}
