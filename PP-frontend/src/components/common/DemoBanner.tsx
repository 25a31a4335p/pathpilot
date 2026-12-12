import { Info } from 'lucide-react';
import { API_CONFIG } from '@/api/client';

export function DemoBanner() {
  if (!API_CONFIG.useMock) return null;

  return (
    <div
      role="region"
      aria-label="Demonstration data notice"
      className="border-b border-gold-600/25 bg-gold-100/80 px-4 py-2 text-xs text-charcoal-900"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Info className="h-3.5 w-3.5 shrink-0 text-gold-700" />
          <span>
            <strong>Demonstration Mode:</strong> Listings, schemes, and career benchmarks shown here
            are sample records for product evaluation — not live official government notices or
            active vacancies.
          </span>
        </div>
        <span className="rounded-full border border-gold-600/30 bg-cream-50 px-2.5 py-0.5 text-[11px] font-medium text-gold-700">
          Mock Adapter Active
        </span>
      </div>
    </div>
  );
}
