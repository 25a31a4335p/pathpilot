import { Bell, CheckCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '@/app/AppProviders';
import { EmptyState } from '@/components/common/EmptyState';
import { PageHeader } from '@/components/common/PageHeader';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { formatDate } from '@/utils/format';

export function NotificationsPage() {
  useDocumentTitle('Notifications');
  const { notifications, unreadNotificationsCount, markAllNotificationsRead } = useApp();

  return (
    <AppShell>
      <PageHeader
        eyebrow="Alert Center"
        title="Notifications"
        description="Stay informed on application deadlines, eligibility signals, scheme updates, and platform notices."
        actions={
          unreadNotificationsCount > 0 ? (
            <Button variant="outline" size="sm" onClick={() => void markAllNotificationsRead()}>
              <CheckCheck className="h-4 w-4" />
              Mark All Read ({unreadNotificationsCount})
            </Button>
          ) : null
        }
      />

      {notifications.length === 0 ? (
        <EmptyState
          title="No notifications"
          description="You are caught up on all deadlines and system updates."
          icon={<Bell className="h-6 w-6" />}
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <Card
              key={n.id}
              padding="md"
              className={n.read ? 'opacity-85' : 'border-plum-700/30 bg-cream-50'}
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={n.read ? 'neutral' : 'orange'}>
                      {n.read ? 'Read' : 'Unread'}
                    </Badge>
                    <Badge tone="plum">{n.category}</Badge>
                    <span className="text-xs text-charcoal-500">
                      {formatDate(n.createdAt)}
                    </span>
                  </div>
                  <h2 className="mt-2 text-base font-semibold text-charcoal-900">{n.title}</h2>
                  <p className="mt-1 text-sm text-charcoal-600">{n.body}</p>
                </div>
                {n.actionRoute && (
                  <Link to={n.actionRoute} className="shrink-0">
                    <Button variant="outline" size="sm">
                      Open
                    </Button>
                  </Link>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  );
}
