import { API_CONFIG, apiRequest, simulateNetworkDelay } from '@/api/client';
import type { ApplicationUpdateFormValues, ReportListingFormValues } from '@/schemas/applicationSchemas';
import type { Opportunity, TrackedApplication } from '@/types';
import { CATEGORY_LABELS } from '@/utils/format';
import { getDemoStore, updateDemoStore } from './demoStore';

export const applicationService = {
  async listApplications(userId: string): Promise<TrackedApplication[]> {
    if (!API_CONFIG.useMock) {
      return apiRequest<TrackedApplication[]>('/applications');
    }
    return simulateNetworkDelay(getDemoStore().applicationsByUser[userId] || [], 100);
  },

  async toggleSaveOpportunity(
    userId: string,
    opportunity: Opportunity,
  ): Promise<{ saved: boolean; items: TrackedApplication[] }> {
    if (!API_CONFIG.useMock) {
      return apiRequest<{ saved: boolean; items: TrackedApplication[] }>(
        `/applications/save/${opportunity.id}`,
        { method: 'POST' },
      );
    }

    let isNowSaved = false;
    const updated = updateDemoStore((prev) => {
      const current = prev.applicationsByUser[userId] || [];
      const existing = current.find((a) => a.opportunityId === opportunity.id);
      if (existing && existing.status === 'saved') {
        isNowSaved = false;
        return {
          ...prev,
          applicationsByUser: {
            ...prev.applicationsByUser,
            [userId]: current.filter((a) => a.opportunityId !== opportunity.id),
          },
        };
      }
      if (existing) {
        isNowSaved = true;
        return prev;
      }

      isNowSaved = true;
      const created: TrackedApplication = {
        id: `app-${Date.now()}`,
        opportunityId: opportunity.id,
        opportunityTitle: opportunity.title,
        organization: opportunity.organization,
        categoryLabel: CATEGORY_LABELS[opportunity.category],
        deadline: opportunity.deadline,
        status: 'saved',
        notes: '',
        updatedAt: new Date().toISOString().slice(0, 10),
      };

      return {
        ...prev,
        applicationsByUser: {
          ...prev.applicationsByUser,
          [userId]: [created, ...current],
        },
      };
    });

    return simulateNetworkDelay(
      { saved: isNowSaved, items: updated.applicationsByUser[userId] || [] },
      120,
    );
  },

  async markAppliedOrCreate(userId: string, opportunity: Opportunity): Promise<TrackedApplication[]> {
    if (!API_CONFIG.useMock) {
      return apiRequest<TrackedApplication[]>(`/applications/${opportunity.id}/apply`, {
        method: 'POST',
      });
    }

    const today = new Date().toISOString().slice(0, 10);
    const updated = updateDemoStore((prev) => {
      const current = prev.applicationsByUser[userId] || [];
      const exists = current.find((a) => a.opportunityId === opportunity.id);
      const nextList: TrackedApplication[] = exists
        ? current.map((item) =>
            item.opportunityId === opportunity.id
              ? { ...item, status: 'applied', appliedAt: today, updatedAt: today }
              : item,
          )
        : [
            {
              id: `app-${Date.now()}`,
              opportunityId: opportunity.id,
              opportunityTitle: opportunity.title,
              organization: opportunity.organization,
              categoryLabel: CATEGORY_LABELS[opportunity.category],
              deadline: opportunity.deadline,
              status: 'applied',
              notes: 'Tracked via PathPilot Explorer',
              appliedAt: today,
              updatedAt: today,
            },
            ...current,
          ];

      return {
        ...prev,
        applicationsByUser: { ...prev.applicationsByUser, [userId]: nextList },
      };
    });

    return simulateNetworkDelay(updated.applicationsByUser[userId] || [], 140);
  },

  async updateApplication(
    userId: string,
    applicationId: string,
    values: ApplicationUpdateFormValues,
  ): Promise<TrackedApplication[]> {
    if (!API_CONFIG.useMock) {
      return apiRequest<TrackedApplication[]>(`/applications/${applicationId}`, {
        method: 'PATCH',
        body: JSON.stringify(values),
      });
    }

    const today = new Date().toISOString().slice(0, 10);
    const updated = updateDemoStore((prev) => {
      const current = prev.applicationsByUser[userId] || [];
      const nextList = current.map((item) =>
        item.id === applicationId
          ? {
              ...item,
              status: values.status,
              notes: values.notes,
              reminderDate: values.reminderDate || undefined,
              reminderText: values.reminderText || undefined,
              appliedAt:
                values.status === 'applied' && !item.appliedAt ? today : item.appliedAt,
              updatedAt: today,
            }
          : item,
      );
      return {
        ...prev,
        applicationsByUser: { ...prev.applicationsByUser, [userId]: nextList },
      };
    });

    return simulateNetworkDelay(updated.applicationsByUser[userId] || [], 140);
  },

  async removeApplication(userId: string, applicationId: string): Promise<TrackedApplication[]> {
    if (!API_CONFIG.useMock) {
      return apiRequest<TrackedApplication[]>(`/applications/${applicationId}`, {
        method: 'DELETE',
      });
    }
    const updated = updateDemoStore((prev) => ({
      ...prev,
      applicationsByUser: {
        ...prev.applicationsByUser,
        [userId]: (prev.applicationsByUser[userId] || []).filter((a) => a.id !== applicationId),
      },
    }));
    return simulateNetworkDelay(updated.applicationsByUser[userId] || [], 120);
  },

  async reportOpportunity(
    opportunity: Opportunity,
    reporterEmail: string,
    values: ReportListingFormValues,
  ): Promise<void> {
    if (!API_CONFIG.useMock) {
      await apiRequest<void>(`/opportunities/${opportunity.id}/report`, {
        method: 'POST',
        body: JSON.stringify(values),
      });
      return;
    }

    updateDemoStore((prev) => ({
      ...prev,
      reportedListings: [
        {
          id: `rep-${Date.now()}`,
          opportunityId: opportunity.id,
          opportunityTitle: opportunity.title,
          reason: values.reason,
          reportedBy: reporterEmail,
          reportedAt: new Date().toISOString().slice(0, 10),
          details: values.details,
          resolutionStatus: 'open',
        },
        ...prev.reportedListings,
      ],
    }));
    await simulateNetworkDelay(undefined, 150);
  },
};
