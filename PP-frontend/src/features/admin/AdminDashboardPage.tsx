import { Activity, Briefcase, Building2, CheckSquare, Flag, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { PageHeader } from '@/components/common/PageHeader';
import { StatCard } from '@/components/common/StatCard';
import { AdminShell } from '@/components/layout/AdminShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { formatDate } from '@/utils/format';
import { useAdminSnapshot } from './useAdminSnapshot';

export function AdminDashboardPage() {
  useDocumentTitle('Admin Overview');
  const { data, loading } = useAdminSnapshot();

  const openReports = data?.reportedListings.filter((r) => r.resolutionStatus === 'open').length || 0;
  const pendingVerifications =
    data?.verificationQueue.filter((q) => q.status === 'pending_review').length || 0;

  return (
    <AdminShell>
      <PageHeader
        eyebrow="Operations & Governance (Demo)"
        title="Administrative Overview"
        description="Monitor demonstration listings, partner organizations, data sources, verification queues, reported items, and audit trails."
      />

      {loading || !data ? (
        <LoadingSkeleton rows={3} />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Listings"
              value={data.opportunities.length}
              hint={`${data.opportunities.filter((o) => o.status === 'active').length} active`}
              icon={<Briefcase className="h-5 w-5" />}
              accent="plum"
            />
            <StatCard
              label="Pending Verifications"
              value={pendingVerifications}
              hint="Awaiting source audit"
              icon={<CheckSquare className="h-5 w-5" />}
              accent="gold"
            />
            <StatCard
              label="Open Reports"
              value={openReports}
              hint="Flagged by users"
              icon={<Flag className="h-5 w-5" />}
              accent="orange"
            />
            <StatCard
              label="Registered Accounts"
              value={data.users.length}
              hint={`${data.organizations.length} partner organizations`}
              icon={<Users className="h-5 w-5" />}
              accent="teal"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card padding="md">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-base font-semibold text-charcoal-900">
                  <Building2 className="h-4 w-4 text-plum-800" />
                  Source Health Snapshot
                </h2>
                <Link to="/admin/organizations" className="text-xs font-semibold text-plum-800 hover:underline">
                  Manage Sources
                </Link>
              </div>
              <ul className="space-y-2">
                {data.sources.map((src) => (
                  <li
                    key={src.id}
                    className="flex items-center justify-between rounded-xl border border-cream-200 bg-cream-100 px-3 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-charcoal-900">{src.name}</p>
                      <p className="text-charcoal-600">
                        {src.feedType} · {src.cadence}
                      </p>
                    </div>
                    <Badge tone={src.status === 'active' ? 'teal' : 'neutral'}>
                      {src.status} · {src.trustScore}%
                    </Badge>
                  </li>
                ))}
              </ul>
            </Card>

            <Card padding="md">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-base font-semibold text-charcoal-900">
                  <Activity className="h-4 w-4 text-teal-700" />
                  Recent Audit Activity
                </h2>
                <Link to="/admin/audit" className="text-xs font-semibold text-plum-800 hover:underline">
                  Full Audit Log
                </Link>
              </div>
              <ul className="space-y-2">
                {data.auditLogs.slice(0, 4).map((log) => (
                  <li
                    key={log.id}
                    className="rounded-xl border border-cream-200 bg-cream-100 px-3 py-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-charcoal-900">{log.action}</span>
                      <span className="text-charcoal-500">{formatDate(log.timestamp)}</span>
                    </div>
                    <p className="mt-0.5 text-charcoal-600">
                      Target: {log.targetLabel} · Actor: {log.actor}
                    </p>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          <Card padding="md" className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-charcoal-700">
              Need to publish a new demonstration listing or moderate flagged entries?
            </p>
            <div className="flex flex-wrap gap-2">
              <Link to="/admin/opportunities">
                <Button variant="primary" size="sm">
                  Manage Opportunities
                </Button>
              </Link>
              <Link to="/admin/verification">
                <Button variant="outline" size="sm">
                  Open Verification Queue
                </Button>
              </Link>
              <Link to="/admin/reports">
                <Button variant="outline" size="sm">
                  Review Reports
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      )}
    </AdminShell>
  );
}
