import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useApp } from '@/app/AppProviders';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { PageHeader } from '@/components/common/PageHeader';
import { VerificationBadge } from '@/components/common/VerificationBadge';
import { FormField } from '@/components/forms/FormField';
import { AdminShell } from '@/components/layout/AdminShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { INDIA_SECTORS, INDIA_STATES_DISTRICTS } from '@/data';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { adminOpportunitySchema, type AdminOpportunityFormValues } from '@/schemas/adminSchemas';
import { adminService } from '@/services/adminService';
import { CATEGORY_LABELS, formatDate } from '@/utils/format';
import { useAdminSnapshot } from './useAdminSnapshot';

export function AdminOpportunitiesPage() {
  useDocumentTitle('Admin Opportunities');
  const { user, pushToast } = useApp();
  const { data, loading, reload } = useAdminSnapshot();
  const [createOpen, setCreateOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AdminOpportunityFormValues>({
    resolver: zodResolver(adminOpportunitySchema),
    defaultValues: {
      category: 'full_time',
      sector: INDIA_SECTORS[0],
      state: 'Maharashtra',
      workMode: 'onsite',
      deadline: '2027-02-15',
      sourceName: 'PathPilot Admin Demo Entry',
    },
  });

  const onCreate = async (values: AdminOpportunityFormValues) => {
    await adminService.createOpportunity(user?.email || 'admin@pathpilot.in', values);
    setCreateOpen(false);
    reset();
    await reload();
    pushToast('Demonstration opportunity added.', 'success');
  };

  const handleToggleStatus = async (oppId: string) => {
    await adminService.toggleOpportunityStatus(user?.email || 'admin@pathpilot.in', oppId);
    await reload();
    pushToast('Listing status updated.', 'info');
  };

  return (
    <AdminShell>
      <PageHeader
        eyebrow="Opportunity Management"
        title="Manage Opportunities"
        description="Create demonstration listings, archive outdated notices, and monitor verification status."
        actions={
          <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Demo Opportunity
          </Button>
        }
      />

      {loading || !data ? (
        <LoadingSkeleton rows={3} />
      ) : (
        <Card padding="none" className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead className="border-b border-cream-300 bg-cream-100 text-xs uppercase tracking-wider text-charcoal-600">
              <tr>
                <th className="px-4 py-3">Title & Organization</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Verification</th>
                <th className="px-4 py-3">Deadline</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-200">
              {data.opportunities.map((opp) => (
                <tr key={opp.id} className="hover:bg-cream-100/70">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-charcoal-900">{opp.title}</p>
                    <p className="text-xs text-charcoal-600">{opp.organization}</p>
                  </td>
                  <td className="px-4 py-3 text-xs">{CATEGORY_LABELS[opp.category]}</td>
                  <td className="px-4 py-3 text-xs">
                    {opp.city}, {opp.state}
                  </td>
                  <td className="px-4 py-3">
                    <VerificationBadge status={opp.verificationStatus} />
                  </td>
                  <td className="px-4 py-3 text-xs tabular-nums">{formatDate(opp.deadline)}</td>
                  <td className="px-4 py-3">
                    <Badge tone={opp.status === 'active' ? 'teal' : 'neutral'}>{opp.status}</Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => void handleToggleStatus(opp.id)}
                    >
                      {opp.status === 'active' ? 'Archive' : 'Activate'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Add Demonstration Opportunity"
        subtitle="New listings created here are flagged as demonstration records."
      >
        <form onSubmit={handleSubmit(onCreate)} className="space-y-3.5">
          <FormField label="Title" htmlFor="ao-title" error={errors.title?.message} required>
            <Input id="ao-title" {...register('title')} />
          </FormField>
          <FormField label="Organization" htmlFor="ao-org" error={errors.organization?.message} required>
            <Input id="ao-org" {...register('organization')} />
          </FormField>
          <div className="grid gap-3 sm:grid-cols-2">
            <FormField label="Category" htmlFor="ao-cat" error={errors.category?.message} required>
              <Select id="ao-cat" {...register('category')}>
                {Object.entries(CATEGORY_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Sector" htmlFor="ao-sec" error={errors.sector?.message} required>
              <Select id="ao-sec" {...register('sector')}>
                {INDIA_SECTORS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <FormField label="State" htmlFor="ao-state" error={errors.state?.message} required>
              <Select id="ao-state" {...register('state')}>
                {Object.keys(INDIA_STATES_DISTRICTS).map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="District" htmlFor="ao-dist" error={errors.district?.message} required>
              <Input id="ao-dist" placeholder="District" {...register('district')} />
            </FormField>
            <FormField label="City" htmlFor="ao-city" error={errors.city?.message} required>
              <Input id="ao-city" placeholder="City" {...register('city')} />
            </FormField>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <FormField label="Work Mode" htmlFor="ao-wm" error={errors.workMode?.message} required>
              <Select id="ao-wm" {...register('workMode')}>
                <option value="onsite">On-site</option>
                <option value="hybrid">Hybrid</option>
                <option value="remote">Remote</option>
                <option value="field">Field</option>
              </Select>
            </FormField>
            <FormField label="Deadline" htmlFor="ao-dl" error={errors.deadline?.message} required>
              <Input id="ao-dl" type="date" {...register('deadline')} />
            </FormField>
          </div>
          <FormField
            label="Compensation Label"
            htmlFor="ao-comp"
            error={errors.compensationLabel?.message}
            required
          >
            <Input id="ao-comp" placeholder="e.g., ₹25,000 – ₹35,000 / month" {...register('compensationLabel')} />
          </FormField>
          <FormField label="Source Name" htmlFor="ao-src" error={errors.sourceName?.message} required>
            <Input id="ao-src" {...register('sourceName')} />
          </FormField>
          <FormField label="Summary" htmlFor="ao-sum" error={errors.summary?.message} required>
            <Textarea id="ao-sum" rows={3} {...register('summary')} />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Publish Demo Listing
            </Button>
          </div>
        </form>
      </Modal>
    </AdminShell>
  );
}
