import type { QualificationLevel, UserMode } from './user';

export type OpportunityCategory =
  | 'full_time'
  | 'part_time'
  | 'internship'
  | 'apprenticeship'
  | 'govt_recruitment'
  | 'psu'
  | 'freelance'
  | 'gig'
  | 'contract'
  | 'remote'
  | 'graduate_trainee'
  | 'returnship';

export type WorkMode = 'onsite' | 'hybrid' | 'remote' | 'field';

export type VerificationStatus = 'demo_sample' | 'source_linked' | 'pending_review' | 'flagged';

export interface EligibilityRule {
  minQualification: QualificationLevel;
  minExperienceYears: number;
  maxExperienceYears?: number;
  allowedStates?: string[]; // empty or undefined means pan-India
  ageRange?: string;
  mandatoryCriteria: string[];
}

export interface Opportunity {
  id: string;
  title: string;
  organization: string;
  organizationType?: string;
  employerSize?: string;
  category: OpportunityCategory;
  sector: string;
  subSectorName?: string;
  jobRoleTitle?: string;
  state: string;
  district: string;
  city: string;
  workMode: WorkMode;
  compensationLabel: string;
  minCompensationMonthlyINR: number;
  maxCompensationMonthlyINR: number;
  deadline: string; // ISO date YYYY-MM-DD
  publishedAt: string;
  lastVerifiedAt?: string;
  sourceUrl?: string;
  externalApplyUrl?: string;
  summary: string;
  responsibilities: string[];
  requiredSkills: string[];
  preferredSkills: string[];
  targetModes: UserMode[];
  eligibility: EligibilityRule;
  sourceName: string;
  sourceType: 'demo_public_portal' | 'demo_employer' | 'demo_skill_council' | 'demo_civic_board';
  verificationStatus: VerificationStatus;
  isDemoData: true;
  status: 'active' | 'archived' | 'draft';
}

export interface OpportunityFilters {
  query: string;
  category: OpportunityCategory | 'all';
  sector: string;
  subSector?: string;
  jobRole?: string;
  employerName?: string;
  orgType?: string;
  companySize?: string;
  state: string;
  district: string;
  city: string;
  qualification: QualificationLevel | 'all';
  experienceBand: 'all' | 'fresher' | '1_3' | '3_7' | '7_plus';
  skill: string;
  workMode: WorkMode | 'all';
  minMonthlyINR: number;
  deadlineWithinDays: number | 'all';
  sortBy: 'relevance' | 'deadline_soonest' | 'compensation_desc' | 'newest';
}
