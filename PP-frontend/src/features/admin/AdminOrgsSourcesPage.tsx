import { useApp } from '@/app/AppProviders';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { PageHeader } from '@/components/common/PageHeader';
import { AdminShell } from '@/components/layout/AdminShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { adminService } from '@/services/adminService';
import { useAdminSnapshot } from './useAdminSnapshot';

export function AdminOrgsSourcesPage() {
  useDocumentTitle('Organizations & Sources');
  const { user, pushToast } = useApp();
  const { data, loading, reload } = useAdminSnapshot();

  const handleToggleSource = async (sourceId: string) => {
    await adminService.toggleSourceStatus(user?.email || 'admin@pathpilot.in', sourceId);
    await reload();
    pushToast('Data source status updated.', 'info');
  };

  return (
    <AdminShell>
      <PageHeader
        eyebrow="Provenance & Partner Registry"
        title="Organizations & Data Sources"
        description="Manage participating employer/public organizations and ingestion source feeds."
      />

      {loading || !data ? (
        <LoadingSkeleton rows={3} />
      ) : (
        <div className="space-y-8">
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-charcoal-900">Organizations</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {data.organizations.map((org) => (
                <Card key={org.id} padding="md">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-semibold text-charcoal-900">{org.name}</h3>
                      <p className="text-xs text-charcoal-600">
                        {org.orgType} · {org.sector} · {org.state}
                      </p>
                    </div>
                    <Badge
                      tone={
                        org.verificationTier === 'verified_partner'
                          ? 'teal'
                          : org.verificationTier === 'pending'
                            ? 'gold'
                            : 'neutral'
                      }
                    >
                      {org.verificationTier.replace('_', ' ')}
                    </Badge>
                  </div>
                  <p className="mt-3 text-xs font-medium text-charcoal-700 tabular-nums">
                    Active Demo Listings: {org.activeListingsCount}
                  </p>
                </Card>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-charcoal-900">Source Feeds</h2>
            <div className="space-y-3">
              {data.sources.map((src) => (
                <Card key={src.id} padding="md">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold text-charcoal-900">{src.name}</h3>
                        <Badge tone={src.status === 'active' ? 'teal' : 'neutral'}>
                          {src.status}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-charcoal-600">
                        {src.domain} · {src.feedType} · {src.cadence} · Trust Score: {src.trustScore}%
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => void handleToggleSource(src.id)}
                    >
                      {src.status === 'active' ? 'Pause Source' : 'Activate Source'}
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </section>
        </div>
      )}
    </AdminShell>
  );
}
