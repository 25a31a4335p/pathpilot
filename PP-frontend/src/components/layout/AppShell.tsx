import React, { useState } from 'react';
import {
  Bell,
  BookmarkCheck,
  BookOpen,
  Briefcase,
  Building2,
  Compass,
  LayoutDashboard,
  Landmark,
  Layers,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  UserCircle,
  X,
} from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '@/app/AppProviders';
import { DemoBanner } from '@/components/common/DemoBanner';
import { SearchInput } from '@/components/common/SearchInput';
import { Badge } from '@/components/ui/Badge';
import { USER_MODE_LIST } from '@/data';
import type { UserMode } from '@/types';
import { cn } from '@/utils/cn';
import { USER_MODE_LABELS } from '@/utils/format';
import { BrandLogo } from './BrandLogo';

const NAV_GROUPS = [
  {
    heading: 'Start & Discover',
    items: [
      { to: '/app/dashboard', label: 'Home & Guide', icon: LayoutDashboard },
      { to: '/app/opportunities', label: 'Jobs & Opportunities', icon: Briefcase },
      { to: '/app/roles', label: 'Industries & Roles', icon: Layers },
      { to: '/app/employers', label: 'Companies & Banks', icon: Building2 },
    ],
  },
  {
    heading: 'Learn & Qualify',
    items: [
      { to: '/app/career', label: 'Career & Skill Fit', icon: Compass },
      { to: '/app/schemes', label: 'Schemes & Scholarships', icon: Landmark },
      { to: '/app/learning', label: 'Learning & Skills', icon: BookOpen },
    ],
  },
  {
    heading: 'My Tracker & Account',
    items: [
      { to: '/app/applications', label: 'Saved & Applied', icon: BookmarkCheck },
      { to: '/app/profile', label: 'Profile & Resume', icon: UserCircle },
      { to: '/app/notifications', label: 'Notifications', icon: Bell },
      { to: '/app/settings', label: 'Settings', icon: Settings },
    ],
  },
];

const QUICK_SUGGESTIONS = [
  'Software Engineer',
  'Probationary Officer',
  'Site Civil Engineer',
  'Public Health Data',
  'Returnship',
  'Apprenticeship',
  'GST & Bookkeeping',
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, switchMode, unreadNotificationsCount, logout } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState('');
  const navigate = useNavigate();

  const handleGlobalSearch = (q: string) => {
    const trimmed = q.trim();
    navigate(trimmed ? `/app/opportunities?q=${encodeURIComponent(trimmed)}` : '/app/opportunities');
    setMobileOpen(false);
  };

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav aria-label="Workspace navigation" className="space-y-4">
      {NAV_GROUPS.map((group) => (
        <div key={group.heading} className="space-y-1">
          <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-charcoal-500">
            {group.heading}
          </p>
          {group.items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    'flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-plum-800 text-cream-50 shadow-xs'
                      : 'text-charcoal-700 hover:bg-cream-200/80 hover:text-charcoal-900',
                  )
                }
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.to === '/app/notifications' && unreadNotificationsCount > 0 && (
                  <span className="rounded-full bg-orange-600 px-1.5 py-0.5 text-[11px] font-semibold text-cream-50 tabular-nums">
                    {unreadNotificationsCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </div>
      ))}
      {user?.role === 'admin' && (
        <div className="pt-3 mt-3 border-t border-cream-300">
          <NavLink
            to="/admin"
            onClick={onNavigate}
            className="flex items-center gap-2.5 rounded-xl border border-plum-700/20 bg-plum-100 px-3 py-2.5 text-sm font-semibold text-plum-900 hover:bg-plum-800 hover:text-cream-50"
          >
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>Admin Console</span>
          </NavLink>
        </div>
      )}
    </nav>
  );

  return (
    <div className="min-h-screen bg-cream-100 text-charcoal-900">
      <DemoBanner />
      <div className="mx-auto flex max-w-[1440px]">
        {/* Desktop Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between border-r border-cream-300 bg-cream-50 p-4 lg:flex">
          <div className="space-y-6 overflow-y-auto pr-1">
            <div className="px-1 pt-1">
              <BrandLogo to="/app/dashboard" />
            </div>

            {user && (
              <div className="rounded-xl border border-cream-300 bg-cream-100 p-3">
                <label
                  htmlFor="sidebar-mode-select"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-charcoal-500"
                >
                  Active Mode
                </label>
                <select
                  id="sidebar-mode-select"
                  value={user.mode}
                  onChange={(e) => void switchMode(e.target.value as UserMode)}
                  className="mt-1.5 h-9 w-full rounded-lg border border-cream-300 bg-cream-50 px-2.5 text-xs font-semibold text-plum-900 focus:border-plum-800 focus:outline-none"
                >
                  {USER_MODE_LIST.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {renderNavLinks()}
          </div>

          <div className="border-t border-cream-300 pt-3">
            {user && (
              <div className="mb-2 flex items-center justify-between gap-2 px-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-charcoal-900">{user.fullName}</p>
                  <p className="truncate text-xs text-charcoal-500">{user.city}, {user.state}</p>
                </div>
                <Badge tone="plum">{USER_MODE_LABELS[user.mode]}</Badge>
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                void logout().then(() => navigate('/login'));
              }}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-charcoal-700 hover:bg-orange-100 hover:text-orange-700"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign out</span>
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 border-b border-cream-300 bg-cream-50/95 px-4 py-3 backdrop-blur-xs sm:px-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 lg:hidden">
                <button
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  aria-label="Open navigation menu"
                  className="rounded-xl border border-cream-300 bg-cream-50 p-2 text-charcoal-800"
                >
                  <Menu className="h-5 w-5" />
                </button>
                <BrandLogo to="/app/dashboard" />
              </div>

              <div className="hidden flex-1 max-w-xl sm:block">
                <SearchInput
                  value={globalQuery}
                  onChange={setGlobalQuery}
                  suggestions={QUICK_SUGGESTIONS}
                  onSubmit={handleGlobalSearch}
                  placeholder="Jump to opportunities, skills, states, or categories..."
                  ariaLabel="Global opportunity search"
                />
              </div>

              <div className="flex items-center gap-2.5">
                <Link
                  to="/app/notifications"
                  aria-label="Notifications"
                  className="relative rounded-xl border border-cream-300 bg-cream-50 p-2 text-charcoal-700 hover:bg-cream-200"
                >
                  <Bell className="h-4 w-4" />
                  {unreadNotificationsCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-600 px-1 text-[10px] font-bold text-cream-50">
                      {unreadNotificationsCount}
                    </span>
                  )}
                </Link>
                <Link
                  to="/app/profile"
                  className="hidden items-center gap-2 rounded-xl border border-cream-300 bg-cream-50 px-3 py-1.5 text-xs font-medium text-charcoal-800 hover:bg-cream-200 sm:flex"
                >
                  <UserCircle className="h-4 w-4 text-plum-800" />
                  <span>{user?.fullName.split(' ')[0] || 'Profile'}</span>
                </Link>
              </div>
            </div>
          </header>

          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <div
            className="fixed inset-0 bg-charcoal-950/50"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 flex w-72 max-w-[85vw] flex-col justify-between bg-cream-50 p-4 shadow-elevated">
            <div className="space-y-4 overflow-y-auto">
              <div className="flex items-center justify-between">
                <BrandLogo to="/app/dashboard" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="rounded-lg p-1.5 text-charcoal-600 hover:bg-cream-200"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <SearchInput
                value={globalQuery}
                onChange={setGlobalQuery}
                onSubmit={handleGlobalSearch}
                placeholder="Search opportunities..."
              />
              {user && (
                <div className="rounded-xl border border-cream-300 bg-cream-100 p-3">
                  <label
                    htmlFor="mobile-mode-select"
                    className="block text-[11px] font-semibold uppercase tracking-wider text-charcoal-500"
                  >
                    Active Mode
                  </label>
                  <select
                    id="mobile-mode-select"
                    value={user.mode}
                    onChange={(e) => void switchMode(e.target.value as UserMode)}
                    className="mt-1 h-9 w-full rounded-lg border border-cream-300 bg-cream-50 px-2.5 text-xs font-semibold text-plum-900"
                  >
                    {USER_MODE_LIST.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              {renderNavLinks(() => setMobileOpen(false))}
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                void logout().then(() => navigate('/login'));
              }}
              className="mt-4 flex w-full items-center gap-2 rounded-xl border border-cream-300 px-3 py-2 text-sm font-medium text-charcoal-700"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
