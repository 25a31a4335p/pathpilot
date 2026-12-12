import { useApp } from '@/app/AppProviders';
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

export function AdminUsersPage() {
  useDocumentTitle('User Management');
  const { user, pushToast } = useApp();
  const { data, loading, reload } = useAdminSnapshot();

  const handleToggleUser = async (targetUserId: string) => {
    await adminService.toggleUserStatus(user?.email || 'admin@pathpilot.in', targetUserId);
    await reload();
    pushToast('Account status updated.', 'info');
  };

  return (
    <AdminShell>
      <PageHeader
        eyebrow="Account Governance"
        title="User Management"
        description="Inspect user accounts, active modes, and account status. Role elevation requires backend authorization."
      />

      {loading || !data ? (
        <LoadingSkeleton rows={3} />
      ) : (
        <Card padding="none" className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead className="border-b border-cream-300 bg-cream-100 text-xs uppercase tracking-wider text-charcoal-600">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Active Mode</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">State</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-200">
              {data.users.map((u) => (
                <tr key={u.id} className="hover:bg-cream-100/70">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-charcoal-900">{u.fullName}</p>
                    <p className="text-xs text-charcoal-600">{u.email}</p>
                  </td>
                  <td className="px-4 py-3 text-xs">{u.mode}</td>
                  <td className="px-4 py-3">
                    <Badge tone={u.role === 'admin' ? 'plum' : 'neutral'}>{u.role}</Badge>
                  </td>
                  <td className="px-4 py-3 text-xs">{u.state}</td>
                  <td className="px-4 py-3 text-xs tabular-nums">{formatDate(u.joinedAt)}</td>
                  <td className="px-4 py-3">
                    <Badge tone={u.status === 'active' ? 'teal' : 'orange'}>{u.status}</Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={u.id === user?.id}
                      onClick={() => void handleToggleUser(u.id)}
                    >
                      {u.status === 'active' ? 'Suspend' : 'Reactivate'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </AdminShell>
  );
}
