import { API_CONFIG, apiRequest } from '@/api/client';
import { INDIA_STATES_DISTRICTS } from '@/data';
import type {
  EmployerDetailResponse,
  EmployerOrganization,
  IndustryOverview,
  JobRoleDefinition,
  JobRoleDetailResponse,
  UserMode,
} from '@/types';

export interface RoleFiltersInput {
  q?: string;
  industry?: string;
  subSector?: string;
  experienceLevel?: string;
  qualification?: string;
  employmentType?: string;
  mode?: UserMode;
}

export interface EmployerFiltersInput {
  q?: string;
  industry?: string;
  orgType?: string;
  companySize?: string;
  state?: string;
  verificationTier?: string;
}

export const taxonomyService = {
  async listIndustries(): Promise<IndustryOverview[]> {
    return apiRequest<IndustryOverview[]>('/taxonomy/industries');
  },

  async listJobRoles(filters?: RoleFiltersInput): Promise<JobRoleDefinition[]> {
    const params = new URLSearchParams();
    if (filters?.q) params.set('q', filters.q);
    if (filters?.industry) params.set('industry', filters.industry);
    if (filters?.subSector) params.set('subSector', filters.subSector);
    if (filters?.experienceLevel) params.set('experienceLevel', filters.experienceLevel);
    if (filters?.qualification) params.set('qualification', filters.qualification);
    if (filters?.employmentType) params.set('employmentType', filters.employmentType);
    if (filters?.mode) params.set('mode', filters.mode);
    const qs = params.toString();
    return apiRequest<JobRoleDefinition[]>(qs ? `/taxonomy/roles?${qs}` : '/taxonomy/roles');
  },

  async getJobRoleDetail(slugOrId: string): Promise<JobRoleDetailResponse> {
    return apiRequest<JobRoleDetailResponse>(`/taxonomy/roles/${encodeURIComponent(slugOrId)}`);
  },

  async listEmployers(filters?: EmployerFiltersInput): Promise<EmployerOrganization[]> {
    const params = new URLSearchParams();
    if (filters?.q) params.set('q', filters.q);
    if (filters?.industry) params.set('industry', filters.industry);
    if (filters?.orgType) params.set('orgType', filters.orgType);
    if (filters?.companySize) params.set('companySize', filters.companySize);
    if (filters?.state) params.set('state', filters.state);
    if (filters?.verificationTier) params.set('verificationTier', filters.verificationTier);
    const qs = params.toString();
    return apiRequest<EmployerOrganization[]>(qs ? `/employers?${qs}` : '/employers');
  },

  async getEmployerDetail(id: string): Promise<EmployerDetailResponse> {
    return apiRequest<EmployerDetailResponse>(`/employers/${encodeURIComponent(id)}`);
  },

  async listStatesAndDistricts(): Promise<Record<string, string[]>> {
    if (!API_CONFIG.useMock) {
      return apiRequest<Record<string, string[]>>('/reference/states');
    }
    return INDIA_STATES_DISTRICTS;
  },
};
