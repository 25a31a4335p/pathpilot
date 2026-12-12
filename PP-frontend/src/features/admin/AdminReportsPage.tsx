import { useApp } from '@/app/AppProviders';
import { EmptyState } from '@/components/common/EmptyState';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { PageHeader } from '@/components/common/PageHeader';
import { AdminShell } from '@/components/layout/AdminShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { adminService } from '@/services/adminService';
import { formatDate } from '@/utils/format';
import { useAdminSnapshot } from './useAdminSnapshot';

export function AdminReportsPage() {
  useDocumentTitle('Reported Listings');
  const { user, pushToast } = useApp();
  const { data, loading, reload } = useAdminSnapshot();

  const handleResolve = async (
    reportId: string,
    resolution: 'resolved_removed' | 'dismissed',
  ) => {
    await adminService.resolveReport(user?.email || 'admin@pathpilot.in', reportId, resolution);
    await reload();
    pushToast('Report resolution saved.', 'success');
  };

  return (
    <AdminShell>
      <PageHeader
        eyebrow="Trust & Safety"
        title="Reported Listings"
        description="Review user-submitted flags for outdated deadlines, misleading pay, or unverified sources."
      />

      {loading || !data ? (
        <LoadingSkeleton rows={3} />
      ) : data.reportedListings.length === 0 ? (
        <EmptyState title="No reports" description="No reported listings in the queue." />
      ) : (
        <div className="space-y-4">
          {data.reportedListings.map((rep) => (
            <Card key={rep.id} padding="md">
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      tone={
                        rep.resolutionStatus === 'open'
                          ? 'orange'
                          : rep.resolutionStatus === 'resolved_removed'
                            ? 'teal'
                            : 'neutral'
                      }
                    >
                      {rep.resolutionStatus.replace('_', ' ')}
                    </Badge>
                    <Badge tone="plum">{rep.reason}</Badge>
                    <span className="text-xs text-charcoal-500">
                      Reported {formatDate(rep.reportedAt)} by {rep.reportedBy}
                    </span>
                  </div>
                  <h2 className="text-base font-semibold text-charcoal-900">
                    {rep.opportunityTitle}
                  </h2>
                  <p className="text-sm text-charcoal-600">{rep.details}</p>
                </div>

                {rep.resolutionStatus === 'open' && (
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => void handleResolve(rep.id, 'resolved_removed')}
                    >
                      Archive Listing & Resolve
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => void handleResolve(rep.id, 'dismissed')}
                    >
                      Dismiss Report
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
