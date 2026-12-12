import React from 'react';
import {
  Activity,
  ArrowLeft,
  Briefcase,
  Building2,
  CheckSquare,
  Flag,
  LayoutGrid,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { DemoBanner } from '@/components/common/DemoBanner';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/utils/cn';
import { BrandLogo } from './BrandLogo';

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutGrid, end: true },
  { to: '/admin/opportunities', label: 'Opportunities', icon: Briefcase, end: false },
  { to: '/admin/organizations', label: 'Orgs & Sources', icon: Building2, end: false },
  { to: '/admin/verification', label: 'Verification Queue', icon: CheckSquare, end: false },
  { to: '/admin/reports', label: 'Reported Listings', icon: Flag, end: false },
  { to: '/admin/users', label: 'Users', icon: Users, end: false },
  { to: '/admin/audit', label: 'Audit Activity', icon: Activity, end: false },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-cream-100 text-charcoal-900">
      <DemoBanner />
      <div className="border-b border-plum-800 bg-plum-900 px-4 py-2 text-xs text-cream-100">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-gold-600" />
            <span>
              <strong>Administrative Console:</strong> UI route checks assist navigation only —
              live administrative permissions must be enforced on backend API endpoints.
            </span>
          </div>
          <Link
            to="/app/dashboard"
            className="inline-flex items-center gap-1 rounded-lg bg-plum-800 px-2.5 py-1 font-medium text-cream-50 hover:bg-plum-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to User App
          </Link>
        </div>
      </div>

      <div className="mx-auto flex max-w-[1440px] flex-col md:flex-row">
        <aside className="w-full shrink-0 border-b border-cream-300 bg-cream-50 p-4 md:min-h-[calc(100vh-5rem)] md:w-64 md:border-b-0 md:border-r">
          <div className="mb-5 flex items-center justify-between">
            <BrandLogo to="/admin" />
            <Badge tone="plum">Admin</Badge>
          </div>
          <nav aria-label="Admin navigation" className="flex flex-wrap gap-1 md:flex-col">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-charcoal-900 text-cream-50'
                        : 'text-charcoal-700 hover:bg-cream-200',
                    )
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </aside>
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
