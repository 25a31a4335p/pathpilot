import { useApp } from '@/app/AppProviders';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { PageHeader } from '@/components/common/PageHeader';
import { VerificationBadge } from '@/components/common/VerificationBadge';
import { AdminShell } from '@/components/layout/AdminShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { adminService } from '@/services/adminService';
import type { VerificationStatus } from '@/types';
import { CATEGORY_LABELS, formatDate } from '@/utils/format';
import { useAdminSnapshot } from './useAdminSnapshot';

export function AdminVerificationQueuePage() {
  useDocumentTitle('Verification Queue');
  const { user, pushToast } = useApp();
  const { data, loading, reload } = useAdminSnapshot();

  const handleSetStatus = async (queueId: string, status: VerificationStatus) => {
    await adminService.updateVerificationStatus(user?.email || 'admin@pathpilot.in', queueId, status);
    await reload();
    pushToast(`Verification updated to ${status.replace('_', ' ')}`, 'success');
  };

  return (
    <AdminShell>
      <PageHeader
        eyebrow="Quality & Provenance Audit"
        title="Verification Queue"
        description="Audit source links, confirm demonstration labeling, or flag listings needing clarification."
      />

      {loading || !data ? (
        <LoadingSkeleton rows={3} />
      ) : (
        <div className="space-y-4">
          {data.verificationQueue.map((item) => (
            <Card key={item.id} padding="md">
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <VerificationBadge status={item.status} />
                    <span className="text-xs font-medium text-charcoal-600">
                      {CATEGORY_LABELS[item.category]} · Submitted {formatDate(item.submittedAt)}
                    </span>
                  </div>
                  <h2 className="text-lg font-semibold text-charcoal-900">{item.title}</h2>
                  <p className="text-xs text-charcoal-600">
                    {item.organization} · Source: {item.sourceName} · By {item.submittedBy}
                  </p>
                  {item.reviewerNote && (
                    <p className="text-xs text-plum-800">Reviewer note: {item.reviewerNote}</p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => void handleSetStatus(item.id, 'source_linked')}
                  >
                    Mark Source-Linked
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void handleSetStatus(item.id, 'demo_sample')}
                  >
                    Mark Demo Sample
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => void handleSetStatus(item.id, 'flagged')}
                  >
                    Flag
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
