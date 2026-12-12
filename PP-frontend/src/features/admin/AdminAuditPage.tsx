import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { PageHeader } from '@/components/common/PageHeader';
import { AdminShell } from '@/components/layout/AdminShell';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { formatDate } from '@/utils/format';
import { useAdminSnapshot } from './useAdminSnapshot';

export function AdminAuditPage() {
  useDocumentTitle('Audit Activity');
  const { data, loading } = useAdminSnapshot();

  return (
    <AdminShell>
      <PageHeader
        eyebrow="Compliance Trail"
        title="Audit Activity"
        description="Chronological log of administrative mutations across listings, verification states, sources, and users."
      />

      {loading || !data ? (
        <LoadingSkeleton rows={3} />
      ) : (
        <div className="space-y-3">
          {data.auditLogs.map((entry) => (
            <Card key={entry.id} padding="md">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="plum">{entry.targetType}</Badge>
                  <Badge tone={entry.outcome === 'success' ? 'teal' : 'orange'}>
                    {entry.outcome}
                  </Badge>
                  <span className="text-sm font-semibold text-charcoal-900">{entry.action}</span>
                </div>
                <span className="text-xs text-charcoal-500 tabular-nums">
                  {formatDate(entry.timestamp)}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-charcoal-600">
                Target: <strong>{entry.targetLabel}</strong> · Actor: {entry.actor}
              </p>
            </Card>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
