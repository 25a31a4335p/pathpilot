import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bell,
  BookmarkCheck,
  Briefcase,
  Building2,
  CheckCircle2,
  Compass,
  Layers,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '@/app/AppProviders';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { PageHeader } from '@/components/common/PageHeader';
import { SearchInput } from '@/components/common/SearchInput';
import { StatCard } from '@/components/common/StatCard';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { MODE_CONFIGS } from '@/data';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { opportunityService } from '@/services/opportunityService';
import type { Opportunity } from '@/types';
import { evaluateOpportunityFit } from '@/utils/eligibility';
import {
  APPLICATION_STATUS_LABELS,
  calculateProfileCompletion,
  CATEGORY_LABELS,
  formatDate,
  USER_MODE_LABELS,
} from '@/utils/format';

export function DashboardPage() {
  useDocumentTitle('Dashboard');
  const { user, applications, notifications, unreadNotificationsCount } = useApp();
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    setLoading(true);
    opportunityService
      .listOpportunities({}, user)
      .then((items) => {
        if (active) setOpportunities(items);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const modeConfig = MODE_CONFIGS[user?.mode || 'job_seeker'];
  const completionPct = useMemo(() => calculateProfileCompletion(user || {}), [user]);

  const rankedRecommendations = useMemo(() => {
    return [...opportunities]
      .map((opp) => {
        const fit = evaluateOpportunityFit(opp, user);
        const modeBonus = modeConfig.recommendedCategories.includes(opp.category) ? 12 : 0;
        return { opp, fit, priority: fit.relevanceScore + modeBonus + (fit.isEligible ? 15 : 0) };
      })
      .sort((a, b) => b.priority - a.priority)
      .slice(0, 4);
  }, [opportunities, user, modeConfig]);

  const eligibleCount = useMemo(
    () => opportunities.filter((o) => evaluateOpportunityFit(o, user).isEligible).length,
    [opportunities, user],
  );

  const missingTopSkill = useMemo(() => {
    const counts = new Map<string, number>();
    rankedRecommendations.forEach(({ fit }) => {
      fit.missingSkills.forEach((skill) => {
        counts.set(skill, (counts.get(skill) || 0) + 1);
      });
    });
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0];
  }, [rankedRecommendations]);

  return (
    <AppShell>
      <PageHeader
        eyebrow={`${USER_MODE_LABELS[user?.mode || 'job_seeker']} Workspace`}
        title={`Welcome back, ${user?.fullName.split(' ')[0] || 'Explorer'}`}
        description={modeConfig.welcomeHeading + ' — ' + modeConfig.welcomeSubtext}
        actions={
          <div className="flex flex-wrap gap-2">
            {modeConfig.quickActions.map((act) => (
              <Link key={act.label} to={act.to}>
                <Button variant="outline" size="sm">
                  {act.label}
                </Button>
              </Link>
            ))}
          </div>
        }
      />

      {/* Quick Search + Profile Completion */}
      <Card padding="md" className="mb-6 border-teal-700/20 bg-cream-50">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-800">
              First-Time User? Follow These 3 Easy Steps
            </p>
            <h2 className="mt-0.5 text-base font-semibold text-charcoal-900">
              Everything is organized simply — pick where you want to start today
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/app/profile">
              <Button variant={completionPct < 100 ? 'primary' : 'outline'} size="sm">
                <CheckCircle2 className="h-3.5 w-3.5" />
                1. Add Education &amp; City
              </Button>
            </Link>
            <Link to="/app/roles">
              <Button variant="outline" size="sm">
                <Layers className="h-3.5 w-3.5" />
                2. Explore 29 Industries &amp; Roles
              </Button>
            </Link>
            <Link to="/app/employers">
              <Button variant="outline" size="sm">
                <Building2 className="h-3.5 w-3.5" />
                3. Browse Companies &amp; Banks
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      <div className="mb-6 grid gap-5 lg:grid-cols-12">
        <Card padding="md" className="lg:col-span-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-plum-800">
                Unified Discovery
              </p>
              <h2 className="mt-0.5 text-lg font-semibold text-charcoal-900">
                Search across roles, schemes, states, or required skills
              </h2>
            </div>
            <Badge tone="gold">Demo Dataset</Badge>
          </div>
          <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
            <SearchInput
              value={searchTerm}
              onChange={setSearchTerm}
              suggestions={[
                'Solar PV Installation',
                'Returnship',
                'Public Health',
                'Apprenticeship',
                'GST & Bookkeeping',
              ]}
              onSubmit={(q) =>
                navigate(
                  q.trim()
                    ? `/app/opportunities?q=${encodeURIComponent(q.trim())}`
                    : '/app/opportunities',
                )
              }
            />
            <Button
              variant="primary"
              onClick={() =>
                navigate(
                  searchTerm.trim()
                    ? `/app/opportunities?q=${encodeURIComponent(searchTerm.trim())}`
                    : '/app/opportunities',
                )
              }
            >
              Search
            </Button>
          </div>
        </Card>

        <Card padding="md" className="flex flex-col justify-between lg:col-span-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">
              Profile Readiness
            </span>
            <span className="text-sm font-bold text-teal-800 tabular-nums">{completionPct}%</span>
          </div>
          <ProgressBar value={completionPct} tone="teal" className="my-2.5" />
          <div className="flex items-center justify-between gap-2 text-xs text-charcoal-600">
            <span>
              {completionPct === 100
                ? 'Baseline complete for eligibility checks'
                : 'Add skills or resume to sharpen matches'}
            </span>
            <Link to="/app/profile" className="font-semibold text-plum-800 hover:underline">
              Edit Profile
            </Link>
          </div>
        </Card>
      </div>

      {/* KPI Row */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Opportunities You Qualify For"
          value={eligibleCount}
          hint={`Out of ${opportunities.length} active demo records`}
          icon={<UserCheck className="h-5 w-5" />}
          accent="teal"
        />
        <StatCard
          label="Tracked Applications"
          value={applications.length}
          hint="Saved, preparing & applied"
          icon={<BookmarkCheck className="h-5 w-5" />}
          accent="plum"
        />
        <StatCard
          label="Career Insight Focus"
          value={user?.skills.length || 0}
          hint={modeConfig.insightFocus}
          icon={<Compass className="h-5 w-5" />}
          accent="gold"
        />
        <StatCard
          label="Unread Alerts"
          value={unreadNotificationsCount}
          hint="Deadlines & eligibility updates"
          icon={<Bell className="h-5 w-5" />}
          accent="orange"
        />
      </div>

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Recommendations */}
        <div className="space-y-4 lg:col-span-8">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-charcoal-900">
              Recommended for {USER_MODE_LABELS[user?.mode || 'job_seeker']} Mode
            </h2>
            <Link
              to="/app/opportunities"
              className="inline-flex items-center gap-1 text-sm font-semibold text-plum-800 hover:underline"
            >
              Explore all
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <LoadingSkeleton rows={3} />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {rankedRecommendations.map(({ opp, fit }) => (
                <Card key={opp.id} padding="md" interactive className="flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone="plum">{CATEGORY_LABELS[opp.category]}</Badge>
                      <span className="text-xs font-semibold text-teal-800 tabular-nums">
                        {fit.relevanceScore}% fit
                      </span>
                    </div>
                    <Link
                      to={`/app/opportunities/${opp.id}`}
                      className="mt-2.5 block text-base font-semibold text-charcoal-900 hover:text-plum-800"
                    >
                      {opp.title}
                    </Link>
                    <p className="mt-0.5 text-xs font-medium text-charcoal-600">
                      {opp.organization} · {opp.city}, {opp.state}
                    </p>
                    <p className="mt-2 text-xs font-semibold text-charcoal-900 tabular-nums">
                      {opp.compensationLabel}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-cream-200 pt-3 text-xs">
                    <span className={fit.isEligible ? 'font-medium text-teal-800' : 'text-orange-700'}>
                      {fit.isEligible ? 'Eligibility met' : 'Criteria mismatch'}
                    </span>
                    <span className="text-charcoal-500">Due {formatDate(opp.deadline)}</span>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {/* Mode Priority Modules */}
          <Card padding="md" className="bg-plum-900 text-cream-50">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gold-600">
                  Mode Playbook
                </p>
                <h3 className="text-lg font-semibold text-cream-50">
                  Priority workflows for {modeConfig.label}s
                </h3>
              </div>
              <Briefcase className="h-5 w-5 text-cream-200" />
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {modeConfig.priorityModules.map((mod) => (
                <Link
                  key={mod.label}
                  to={mod.to}
                  className="rounded-xl border border-plum-700 bg-plum-950/60 p-3 transition hover:border-gold-600"
                >
                  <p className="text-sm font-semibold text-cream-50">{mod.label}</p>
                  <p className="mt-1 text-xs text-cream-200/80">{mod.description}</p>
                </Link>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Column: Insights, Saved & Recent Activity */}
        <div className="space-y-5 lg:col-span-4">
          <Card padding="md">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-gold-700" />
              <h2 className="text-base font-semibold text-charcoal-900">Career Intelligence</h2>
            </div>
            <p className="mt-2 text-sm text-charcoal-600">
              {missingTopSkill ? (
                <>
                  Adding <strong>{missingTopSkill}</strong> is the highest-leverage step across your
                  top matched roles.
                </>
              ) : (
                'Your current skill profile aligns strongly with your recommended demo roles.'
              )}
            </p>
            <div className="mt-3 flex gap-2">
              <Link to="/app/career">
                <Button variant="secondary" size="sm">
                  Open Skill-Gap View
                </Button>
              </Link>
              <Link to="/app/learning">
                <Button variant="ghost" size="sm">
                  Find Courses
                </Button>
              </Link>
            </div>
          </Card>

          <Card padding="md">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-semibold text-charcoal-900">Saved & Tracked</h2>
              <Link to="/app/applications" className="text-xs font-semibold text-plum-800 hover:underline">
                Manage all
              </Link>
            </div>
            {applications.length === 0 ? (
              <p className="text-xs text-charcoal-600">
                No tracked opportunities yet. Save any listing from the Opportunity Explorer.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {applications.slice(0, 4).map((app) => (
                  <li
                    key={app.id}
                    className="rounded-xl border border-cream-200 bg-cream-100 p-2.5 text-xs"
                  >
                    <p className="font-semibold text-charcoal-900">{app.opportunityTitle}</p>
                    <div className="mt-1 flex items-center justify-between text-charcoal-600">
                      <Badge tone="neutral">{APPLICATION_STATUS_LABELS[app.status]}</Badge>
                      <span>Due {formatDate(app.deadline)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card padding="md">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-semibold text-charcoal-900">Recent Activity</h2>
              <Link to="/app/notifications" className="text-xs font-semibold text-plum-800 hover:underline">
                All alerts
              </Link>
            </div>
            <ul className="space-y-2.5">
              {notifications.slice(0, 3).map((n) => (
                <li key={n.id} className="border-b border-cream-200 pb-2 last:border-b-0 last:pb-0">
                  <p className="text-xs font-semibold text-charcoal-900">{n.title}</p>
                  <p className="mt-0.5 text-xs text-charcoal-600">{n.body}</p>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
