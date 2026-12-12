import { API_CONFIG, apiRequest, simulateNetworkDelay } from '@/api/client';
import type { AdminOpportunityFormValues } from '@/schemas/adminSchemas';
import type {
  AdminOrganization,
  AdminSourceRecord,
  AdminUserSummary,
  AuditLogEntry,
  Opportunity,
  ReportedListing,
  VerificationQueueItem,
  VerificationStatus,
} from '@/types';
import { getDemoStore, updateDemoStore } from './demoStore';

export interface AdminSnapshot {
  opportunities: Opportunity[];
  organizations: AdminOrganization[];
  sources: AdminSourceRecord[];
  verificationQueue: VerificationQueueItem[];
  reportedListings: ReportedListing[];
  users: AdminUserSummary[];
  auditLogs: AuditLogEntry[];
}

export const adminService = {
  async getSnapshot(): Promise<AdminSnapshot> {
    if (!API_CONFIG.useMock) {
      return apiRequest<AdminSnapshot>('/admin/snapshot');
    }
    const store = getDemoStore();
    return simulateNetworkDelay(
      {
        opportunities: store.opportunities,
        organizations: store.organizations,
        sources: store.sources,
        verificationQueue: store.verificationQueue,
        reportedListings: store.reportedListings,
        users: store.adminUsers,
        auditLogs: store.auditLogs,
      },
      120,
    );
  },

  async createOpportunity(
    actorEmail: string,
    values: AdminOpportunityFormValues,
  ): Promise<Opportunity> {
    if (!API_CONFIG.useMock) {
      return apiRequest<Opportunity>('/admin/opportunities', {
        method: 'POST',
        body: JSON.stringify(values),
      });
    }

    const created: Opportunity = {
      id: `opp-demo-${Date.now()}`,
      title: values.title,
      organization: values.organization,
      category: values.category,
      sector: values.sector,
      state: values.state,
      district: values.district,
      city: values.city,
      workMode: values.workMode,
      compensationLabel: values.compensationLabel,
      minCompensationMonthlyINR: 25000,
      maxCompensationMonthlyINR: 45000,
      deadline: values.deadline,
      publishedAt: new Date().toISOString().slice(0, 10),
      summary: values.summary,
      responsibilities: ['Added via PathPilot Admin Demonstration Console'],
      requiredSkills: ['Project Coordination'],
      preferredSkills: [],
      targetModes: ['job_seeker', 'student'],
      eligibility: {
        minQualification: 'graduate',
        minExperienceYears: 0,
        mandatoryCriteria: ['Created in admin demonstration mode'],
      },
      sourceName: values.sourceName,
      sourceType: 'demo_employer',
      verificationStatus: 'demo_sample',
      isDemoData: true,
      status: 'active',
    };

    updateDemoStore((prev) => ({
      ...prev,
      opportunities: [created, ...prev.opportunities],
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          actor: actorEmail,
          action: 'Created demonstration opportunity listing',
          targetType: 'opportunity',
          targetLabel: created.title,
          timestamp: new Date().toISOString(),
          outcome: 'success',
        },
        ...prev.auditLogs,
      ],
    }));

    return simulateNetworkDelay(created, 140);
  },

  async toggleOpportunityStatus(actorEmail: string, opportunityId: string): Promise<void> {
    if (!API_CONFIG.useMock) {
      await apiRequest<void>(`/admin/opportunities/${opportunityId}/toggle`, { method: 'POST' });
      return;
    }

    updateDemoStore((prev) => {
      const target = prev.opportunities.find((o) => o.id === opportunityId);
      const nextStatus = target?.status === 'active' ? 'archived' : 'active';
      return {
        ...prev,
        opportunities: prev.opportunities.map((o) =>
          o.id === opportunityId ? { ...o, status: nextStatus } : o,
        ),
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            actor: actorEmail,
            action: `Changed listing status to ${nextStatus}`,
            targetType: 'opportunity',
            targetLabel: target?.title || opportunityId,
            timestamp: new Date().toISOString(),
            outcome: 'success',
          },
          ...prev.auditLogs,
        ],
      };
    });
    await simulateNetworkDelay(undefined, 120);
  },

  async updateVerificationStatus(
    actorEmail: string,
    queueId: string,
    status: VerificationStatus,
  ): Promise<void> {
    if (!API_CONFIG.useMock) {
      await apiRequest<void>(`/admin/verification/${queueId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      return;
    }

    updateDemoStore((prev) => {
      const item = prev.verificationQueue.find((q) => q.id === queueId);
      return {
        ...prev,
        verificationQueue: prev.verificationQueue.map((q) =>
          q.id === queueId ? { ...q, status } : q,
        ),
        opportunities: item
          ? prev.opportunities.map((o) =>
              o.id === item.opportunityId ? { ...o, verificationStatus: status } : o,
            )
          : prev.opportunities,
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            actor: actorEmail,
            action: `Updated verification status to ${status}`,
            targetType: 'opportunity',
            targetLabel: item?.title || queueId,
            timestamp: new Date().toISOString(),
            outcome: 'success',
          },
          ...prev.auditLogs,
        ],
      };
    });
    await simulateNetworkDelay(undefined, 120);
  },

  async resolveReport(
    actorEmail: string,
    reportId: string,
    resolution: 'resolved_removed' | 'dismissed',
  ): Promise<void> {
    if (!API_CONFIG.useMock) {
      await apiRequest<void>(`/admin/reports/${reportId}`, {
        method: 'PATCH',
        body: JSON.stringify({ resolution }),
      });
      return;
    }

    updateDemoStore((prev) => {
      const report = prev.reportedListings.find((r) => r.id === reportId);
      return {
        ...prev,
        reportedListings: prev.reportedListings.map((r) =>
          r.id === reportId ? { ...r, resolutionStatus: resolution } : r,
        ),
        opportunities:
          resolution === 'resolved_removed' && report
            ? prev.opportunities.map((o) =>
                o.id === report.opportunityId ? { ...o, status: 'archived' } : o,
              )
            : prev.opportunities,
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            actor: actorEmail,
            action: `Marked report as ${resolution}`,
            targetType: 'report',
            targetLabel: report?.opportunityTitle || reportId,
            timestamp: new Date().toISOString(),
            outcome: 'success',
          },
          ...prev.auditLogs,
        ],
      };
    });
    await simulateNetworkDelay(undefined, 120);
  },

  async toggleSourceStatus(actorEmail: string, sourceId: string): Promise<void> {
    if (!API_CONFIG.useMock) {
      await apiRequest<void>(`/admin/sources/${sourceId}/toggle`, { method: 'POST' });
      return;
    }
    updateDemoStore((prev) => {
      const target = prev.sources.find((s) => s.id === sourceId);
      const nextStatus = target?.status === 'active' ? 'paused' : 'active';
      return {
        ...prev,
        sources: prev.sources.map((s) =>
          s.id === sourceId ? { ...s, status: nextStatus } : s,
        ),
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            actor: actorEmail,
            action: `Set source status to ${nextStatus}`,
            targetType: 'source',
            targetLabel: target?.name || sourceId,
            timestamp: new Date().toISOString(),
            outcome: 'success',
          },
          ...prev.auditLogs,
        ],
      };
    });
    await simulateNetworkDelay(undefined, 120);
  },

  async toggleUserStatus(actorEmail: string, targetUserId: string): Promise<void> {
    if (!API_CONFIG.useMock) {
      await apiRequest<void>(`/admin/users/${targetUserId}/toggle`, { method: 'POST' });
      return;
    }
    updateDemoStore((prev) => {
      const target = prev.adminUsers.find((u) => u.id === targetUserId);
      const nextStatus = target?.status === 'active' ? 'suspended' : 'active';
      return {
        ...prev,
        adminUsers: prev.adminUsers.map((u) =>
          u.id === targetUserId ? { ...u, status: nextStatus } : u,
        ),
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            actor: actorEmail,
            action: `Updated user account status to ${nextStatus}`,
            targetType: 'user',
            targetLabel: target?.email || targetUserId,
            timestamp: new Date().toISOString(),
            outcome: 'success',
          },
          ...prev.auditLogs,
        ],
      };
    });
    await simulateNetworkDelay(undefined, 120);
  },
};
