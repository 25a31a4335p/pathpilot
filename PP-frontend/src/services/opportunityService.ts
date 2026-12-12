import { API_CONFIG, apiRequest, simulateNetworkDelay } from '@/api/client';
import type { Opportunity, OpportunityFilters, UserProfile } from '@/types';
import { evaluateOpportunityFit } from '@/utils/eligibility';
import { daysUntil, QUALIFICATION_RANK } from '@/utils/format';
import { getDemoStore } from './demoStore';

export const opportunityService = {
  async listOpportunities(
    filters?: Partial<OpportunityFilters>,
    user?: UserProfile | null,
  ): Promise<Opportunity[]> {
    if (!API_CONFIG.useMock) {
      const params = new URLSearchParams();
      if (filters?.query) params.set('query', filters.query);
      if (filters?.category && filters.category !== 'all') params.set('category', filters.category);
      if (filters?.sector) params.set('sector', filters.sector);
      if (filters?.subSector) params.set('subSector', filters.subSector);
      if (filters?.jobRole) params.set('jobRole', filters.jobRole);
      if (filters?.employerName) params.set('employerName', filters.employerName);
      if (filters?.orgType) params.set('orgType', filters.orgType);
      if (filters?.companySize) params.set('companySize', filters.companySize);
      if (filters?.state) params.set('state', filters.state);
      if (filters?.district) params.set('district', filters.district);
      if (filters?.city) params.set('city', filters.city);
      if (filters?.qualification && filters.qualification !== 'all') {
        params.set('qualification', filters.qualification);
      }
      if (filters?.experienceBand && filters.experienceBand !== 'all') {
        params.set('experienceBand', filters.experienceBand);
      }
      if (filters?.skill) params.set('skill', filters.skill);
      if (filters?.workMode && filters.workMode !== 'all') params.set('workMode', filters.workMode);
      if (filters?.minMonthlyINR && filters.minMonthlyINR > 0) {
        params.set('minMonthlyINR', String(filters.minMonthlyINR));
      }
      if (filters?.deadlineWithinDays && filters.deadlineWithinDays !== 'all') {
        params.set('deadlineWithinDays', String(filters.deadlineWithinDays));
      }
      if (filters?.sortBy) params.set('sortBy', filters.sortBy);
      const qs = params.toString();
      return apiRequest<Opportunity[]>(qs ? `/opportunities?${qs}` : '/opportunities');
    }

    const store = getDemoStore();
    let list = store.opportunities.filter((o) => o.status === 'active');

    if (filters) {
      const q = filters.query?.trim().toLowerCase();
      if (q) {
        list = list.filter(
          (o) =>
            o.title.toLowerCase().includes(q) ||
            o.organization.toLowerCase().includes(q) ||
            o.sector.toLowerCase().includes(q) ||
            o.city.toLowerCase().includes(q) ||
            o.state.toLowerCase().includes(q) ||
            o.requiredSkills.some((s) => s.toLowerCase().includes(q)),
        );
      }

      if (filters.category && filters.category !== 'all') {
        list = list.filter((o) => o.category === filters.category);
      }
      if (filters.sector) {
        list = list.filter((o) => o.sector === filters.sector);
      }
      if (filters.subSector) {
        const subQ = filters.subSector.toLowerCase();
        list = list.filter((o) => (o.subSectorName || '').toLowerCase().includes(subQ));
      }
      if (filters.jobRole) {
        const roleQ = filters.jobRole.toLowerCase();
        list = list.filter(
          (o) =>
            (o.jobRoleTitle || '').toLowerCase().includes(roleQ) ||
            o.title.toLowerCase().includes(roleQ),
        );
      }
      if (filters.employerName) {
        const empQ = filters.employerName.toLowerCase();
        list = list.filter((o) => o.organization.toLowerCase().includes(empQ));
      }
      if (filters.orgType) {
        const otQ = filters.orgType.toLowerCase();
        list = list.filter((o) => (o.organizationType || '').toLowerCase().includes(otQ));
      }
      if (filters.companySize) {
        const csQ = filters.companySize.toLowerCase();
        list = list.filter((o) => (o.employerSize || '').toLowerCase().includes(csQ));
      }
      if (filters.state) {
        list = list.filter((o) => o.state === filters.state);
      }
      if (filters.district) {
        list = list.filter((o) => o.district === filters.district);
      }
      if (filters.city) {
        const cityQ = filters.city.toLowerCase();
        list = list.filter((o) => o.city.toLowerCase().includes(cityQ));
      }
      if (filters.qualification && filters.qualification !== 'all') {
        const selectedRank = QUALIFICATION_RANK[filters.qualification];
        list = list.filter(
          (o) => QUALIFICATION_RANK[o.eligibility.minQualification] <= selectedRank,
        );
      }
      if (filters.experienceBand && filters.experienceBand !== 'all') {
        list = list.filter((o) => {
          const min = o.eligibility.minExperienceYears;
          if (filters.experienceBand === 'fresher') return min === 0;
          if (filters.experienceBand === '1_3') return min <= 3;
          if (filters.experienceBand === '3_7') return min >= 2 && min <= 7;
          return min >= 5;
        });
      }
      if (filters.skill) {
        const skillLower = filters.skill.toLowerCase();
        list = list.filter(
          (o) =>
            o.requiredSkills.some((s) => s.toLowerCase().includes(skillLower)) ||
            o.preferredSkills.some((s) => s.toLowerCase().includes(skillLower)),
        );
      }
      if (filters.workMode && filters.workMode !== 'all') {
        list = list.filter((o) => o.workMode === filters.workMode);
      }
      if (filters.minMonthlyINR && filters.minMonthlyINR > 0) {
        list = list.filter((o) => o.maxCompensationMonthlyINR >= filters.minMonthlyINR!);
      }
      if (filters.deadlineWithinDays && filters.deadlineWithinDays !== 'all') {
        const limit = filters.deadlineWithinDays;
        list = list.filter((o) => daysUntil(o.deadline) <= limit && daysUntil(o.deadline) >= 0);
      }

      const sortBy = filters.sortBy || 'relevance';
      list = [...list].sort((a, b) => {
        if (sortBy === 'deadline_soonest') {
          return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
        }
        if (sortBy === 'compensation_desc') {
          return b.maxCompensationMonthlyINR - a.maxCompensationMonthlyINR;
        }
        if (sortBy === 'newest') {
          return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
        }
        const fitA = evaluateOpportunityFit(a, user || null).relevanceScore;
        const fitB = evaluateOpportunityFit(b, user || null).relevanceScore;
        return fitB - fitA;
      });
    }

    return simulateNetworkDelay(list, 140);
  },

  async getOpportunityById(id: string): Promise<Opportunity | null> {
    if (!API_CONFIG.useMock) {
      return apiRequest<Opportunity>(`/opportunities/${id}`);
    }
    const found = getDemoStore().opportunities.find((o) => o.id === id) || null;
    return simulateNetworkDelay(found, 100);
  },
};
