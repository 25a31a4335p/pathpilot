import { useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { BellRing, CalendarClock, Edit3, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { useApp } from '@/app/AppProviders';
import { EmptyState } from '@/components/common/EmptyState';
import { PageHeader } from '@/components/common/PageHeader';
import { FormField } from '@/components/forms/FormField';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import {
  applicationUpdateSchema,
  type ApplicationUpdateFormValues,
} from '@/schemas/applicationSchemas';
import { applicationService } from '@/services/applicationService';
import type { ApplicationStatus, TrackedApplication } from '@/types';
import { APPLICATION_STATUS_LABELS, daysUntil, formatDate } from '@/utils/format';

export function ApplicationsPage() {
  useDocumentTitle('Applications & Tracking');
  const { user, applications, refreshApplications, pushToast } = useApp();
  const [statusFilter, setStatusFilter] = useState<'all' | ApplicationStatus>('all');
  const [editingItem, setEditingItem] = useState<TrackedApplication | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ApplicationUpdateFormValues>({
    resolver: zodResolver(applicationUpdateSchema),
  });

  const filtered = useMemo(
    () =>
      applications.filter((a) => statusFilter === 'all' || a.status === statusFilter),
    [applications, statusFilter],
  );

  const upcomingReminders = useMemo(
    () => applications.filter((a) => Boolean(a.reminderDate)),
    [applications],
  );

  const openEditModal = (item: TrackedApplication) => {
    setEditingItem(item);
    reset({
      status: item.status,
      notes: item.notes,
      reminderDate: item.reminderDate || '',
      reminderText: item.reminderText || '',
    });
  };

  const onSaveUpdate = async (values: ApplicationUpdateFormValues) => {
    if (!user || !editingItem) return;
    await applicationService.updateApplication(user.id, editingItem.id, values);
    await refreshApplications();
    setEditingItem(null);
    pushToast('Application tracker updated.', 'success');
  };

  const handleRemove = async (appId: string) => {
    if (!user) return;
    await applicationService.removeApplication(user.id, appId);
    await refreshApplications();
    pushToast('Removed from tracker.', 'info');
  };

  return (
    <AppShell>
      <PageHeader
        eyebrow="Personal Pipeline"
        title="Applications & Saved Tracker"
        description="Manage saved opportunities, update application status, keep private preparation notes, and set deadline reminders."
        actions={
          <Select
            aria-label="Filter applications by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | ApplicationStatus)}
            className="w-48"
          >
            <option value="all">All Statuses ({applications.length})</option>
            {Object.entries(APPLICATION_STATUS_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </Select>
        }
      />

      {upcomingReminders.length > 0 && (
        <Card padding="md" className="mb-6 border-teal-700/25 bg-teal-100/40">
          <div className="flex items-center gap-2">
            <BellRing className="h-4 w-4 text-teal-800" />
            <h2 className="text-sm font-semibold text-charcoal-900">Active Reminders</h2>
          </div>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {upcomingReminders.map((rem) => (
              <div
                key={rem.id}
                className="rounded-xl border border-cream-300 bg-cream-50 p-3 text-xs"
              >
                <p className="font-semibold text-charcoal-900">{rem.opportunityTitle}</p>
                <p className="mt-1 text-teal-800">
                  {formatDate(rem.reminderDate || '')} — {rem.reminderText || 'Follow up'}
                </p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {filtered.length === 0 ? (
        <EmptyState
          title="No tracked applications in this view"
          description="Save or mark opportunities as Applied from the Opportunity Explorer to manage them here."
          action={
            <Link to="/app/opportunities">
              <Button variant="primary" size="sm">
                Browse Opportunities
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-3.5">
          {filtered.map((item) => {
            const daysLeft = daysUntil(item.deadline);
            return (
              <Card key={item.id} padding="md">
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={item.status === 'applied' || item.status === 'shortlisted' ? 'teal' : 'plum'}>
                        {APPLICATION_STATUS_LABELS[item.status]}
                      </Badge>
                      <Badge tone="neutral">{item.categoryLabel}</Badge>
                      <span className="inline-flex items-center gap-1 text-xs text-charcoal-600 tabular-nums">
                        <CalendarClock className="h-3.5 w-3.5" />
                        Deadline: {formatDate(item.deadline)}
                        {daysLeft >= 0 && daysLeft <= 14 && (
                          <span className="font-semibold text-orange-700">({daysLeft}d left)</span>
                        )}
                      </span>
                    </div>

                    <Link
                      to={`/app/opportunities/${item.opportunityId}`}
                      className="block text-lg font-semibold text-charcoal-900 hover:text-plum-800"
                    >
                      {item.opportunityTitle}
                    </Link>
                    <p className="text-xs font-medium text-charcoal-600">{item.organization}</p>

                    {item.notes && (
                      <p className="mt-2 rounded-xl border border-cream-200 bg-cream-100 px-3 py-2 text-xs text-charcoal-700">
                        <strong>Note:</strong> {item.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => openEditModal(item)}>
                      <Edit3 className="h-3.5 w-3.5" />
                      Update Status & Notes
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Remove ${item.opportunityTitle}`}
                      onClick={() => void handleRemove(item.id)}
                    >
                      <Trash2 className="h-4 w-4 text-orange-700" />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(editingItem)}
        onClose={() => setEditingItem(null)}
        title="Update Application Progress"
        subtitle={editingItem?.opportunityTitle}
      >
        <form onSubmit={handleSubmit(onSaveUpdate)} className="space-y-4">
          <FormField label="Status" htmlFor="app-status" error={errors.status?.message} required>
            <Select id="app-status" {...register('status')}>
              {Object.entries(APPLICATION_STATUS_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField label="Personal notes" htmlFor="app-notes" error={errors.notes?.message}>
            <Textarea
              id="app-notes"
              rows={3}
              placeholder="Document checklist, interview prep, or contact notes..."
              {...register('notes')}
            />
          </FormField>

          <div className="grid gap-3 sm:grid-cols-2">
            <FormField label="Reminder date" htmlFor="app-rem-date" error={errors.reminderDate?.message}>
              <Input id="app-rem-date" type="date" {...register('reminderDate')} />
            </FormField>

            <FormField label="Reminder note" htmlFor="app-rem-text" error={errors.reminderText?.message}>
              <Input id="app-rem-text" placeholder="e.g., Follow up on shortlist" {...register('reminderText')} />
            </FormField>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setEditingItem(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
