import type { QualificationLevel, UserMode } from './user';

export interface CareerPathway {
  id: string;
  title: string;
  sector: string;
  description: string;
  targetModes: UserMode[];
  entryQualification: QualificationLevel;
  typicalSalaryRangeINR: string;
  demandOutlook: 'High Growth' | 'Steady Demand' | 'Emerging';
  coreSkills: string[];
  stages: {
    stage: string;
    duration: string;
    focus: string;
  }[];
  nextSteps: string[];
  isDemoData: true;
}

export interface SchemeOrScholarship {
  id: string;
  title: string;
  kind: 'govt_scheme' | 'scholarship' | 'skill_program' | 'training_initiative' | 'entrepreneurship_support';
  ministryOrBody: string;
  level: 'Central' | 'State';
  stateCoverage: string;
  targetModes: UserMode[];
  minQualification: QualificationLevel;
  eligibilitySummary: string[];
  benefitsSummary: string;
  requiredDocuments?: string[];
  applicationProcedure?: string[];
  deadline: string;
  sourcePortalLabel: string;
  officialSourceUrl?: string;
  verificationStatus: 'demo_sample' | 'source_linked';
  isDemoData: true;
}

export interface LearningCourse {
  id: string;
  title: string;
  provider: string;
  skillCategory: string;
  sector: string;
  level: 'Foundation' | 'Intermediate' | 'Advanced';
  durationLabel: string;
  format: 'Self-paced' | 'Cohort' | 'Practical Workshop';
  costType: 'Free / Public' | 'Subsidized' | 'Paid';
  skillsCovered: string[];
  certificateIncluded: boolean;
  hostingType?: string;
  externalUrl?: string;
  targetModes: UserMode[];
  isDemoData: true;
}

export type ApplicationStatus =
  | 'saved'
  | 'preparing'
  | 'applied'
  | 'shortlisted'
  | 'interview_scheduled'
  | 'offer_received'
  | 'closed';

export interface TrackedApplication {
  id: string;
  opportunityId: string;
  opportunityTitle: string;
  organization: string;
  categoryLabel: string;
  deadline: string;
  status: ApplicationStatus;
  notes: string;
  reminderDate?: string;
  reminderText?: string;
  updatedAt: string;
  appliedAt?: string;
}

export interface PlatformNotification {
  id: string;
  title: string;
  body: string;
  category: 'deadline' | 'eligibility' | 'scheme' | 'system' | 'application';
  createdAt: string;
  read: boolean;
  actionRoute?: string;
}
