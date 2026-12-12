import type { Opportunity } from './opportunity';
import type { UserMode } from './user';

export interface IndustryOverview {
  name: string;
  slug: string;
  displayOrder: number;
  description: string;
  subSectors: string[];
  roleCount: number;
}

export interface JobRoleDefinition {
  id: string;
  standardTitle: string;
  slug: string;
  alternativeTitles: string[];
  sectorName: string;
  subSectorName: string;
  jobFamily: string;
  description: string;
  responsibilities: string[];
  technicalSkills: string[];
  softSkills: string[];
  educationalQualifications: string[];
  degreeDiplomaPathways: string[];
  certificationsLicences: string[];
  entryRequirements: string;
  experienceLevel: string;
  experienceMinYears: number;
  experienceMaxYears?: number;
  careerProgression: string[];
  relatedRoleSlugs: string[];
  employmentTypes: string[];
  workEnvironments: string[];
  searchKeywords: string[];
  learningTopics: string[];
  recommendedModes: UserMode[];
  isDemoData: true;
}

export interface EmployerOrganization {
  id: string;
  name: string;
  slug?: string;
  sector: string;
  state: string;
  headquartersCity?: string;
  orgType: string;
  companySize?: string;
  description?: string;
  websiteUrl?: string;
  verificationTier: 'verified_partner' | 'standard_review' | 'pending';
  activeListingsCount: number;
}

export interface JobRoleDetailResponse {
  role: JobRoleDefinition;
  matchingOpportunities: Opportunity[];
}

export interface EmployerDetailResponse {
  employer: EmployerOrganization;
  opportunities: Opportunity[];
}
