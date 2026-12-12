import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';

export function BrandLogo({ to = '/', light = false }: { to?: string; light?: boolean }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 focus:outline-none">
      <span
        className={`flex h-9 w-9 items-center justify-center rounded-xl ${
          light ? 'bg-cream-50 text-plum-900' : 'bg-plum-800 text-cream-50'
        } shadow-xs`}
      >
        <Compass className="h-5 w-5" />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-editorial text-lg font-semibold tracking-tight ${
            light ? 'text-cream-50' : 'text-charcoal-900'
          }`}
        >
          PathPilot
        </span>
        <span
          className={`text-[10px] font-medium uppercase tracking-widest ${
            light ? 'text-cream-200/80' : 'text-charcoal-500'
          }`}
        >
          India Opportunity OS
        </span>
      </span>
    </Link>
  );
}
