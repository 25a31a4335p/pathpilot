export type UserMode =
  | 'student'
  | 'job_seeker'
  | 'employee'
  | 'freelancer'
  | 'skilled_worker'
  | 'citizen'
  | 'entrepreneur'
  | 'career_returner';

export type AccountRole = 'user' | 'admin';

export type AccountStatus = 'active' | 'suspended';

export type QualificationLevel =
  | '10th_pass'
  | '12th_pass'
  | 'iti_diploma'
  | 'graduate'
  | 'postgraduate'
  | 'doctorate'
  | 'vocational_certified';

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

export type ApplicationStatus =
  | 'saved'
  | 'preparing'
  | 'applied'
  | 'shortlisted'
  | 'interview_scheduled'
  | 'offer_received'
  | 'closed';

export interface EducationDTO {
  id: string;
  level: QualificationLevel;
  degreeOrCourse: string;
  institution: string;
  fieldOfStudy: string;
  completionYear: string;
  scoreOrGrade?: string;
}

export interface ExperienceDTO {
  id: string;
  title: string;
  organization: string;
  sector: string;
  startYear: string;
  endYear: string;
  isCurrent: boolean;
  summary: string;
}

export interface CertificationDTO {
  id: string;
  name: string;
  issuer: string;
  credentialYear: string;
  status: 'completed' | 'in_progress' | 'planned';
}

export interface UserProfileDTO {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  headline: string;
  mode: UserMode;
  role: AccountRole;
  onboardingCompleted: boolean;
  highestQualification: QualificationLevel;
  yearsOfExperience: number;
  careerBreakYears?: number;
  state: string;
  district: string;
  city: string;
  preferredLocations: string[];
  preferredSectors: string[];
  skills: string[];
  languages: string[];
  education: EducationDTO[];
  experience: ExperienceDTO[];
  certifications: CertificationDTO[];
  resumeFileName?: string;
  resumeUpdatedAt?: string;
  resumeSummary?: string;
  updatedAt: string;
}

export interface OpportunityDTO {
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
  deadline: string;
  publishedAt: string;
  lastVerifiedAt?: string;
  sourceUrl?: string;
  externalApplyUrl?: string;
  summary: string;
  responsibilities: string[];
  requiredSkills: string[];
  preferredSkills: string[];
  targetModes: UserMode[];
  eligibility: {
    minQualification: QualificationLevel;
    minExperienceYears: number;
    maxExperienceYears?: number;
    allowedStates?: string[];
    ageRange?: string;
    mandatoryCriteria: string[];
  };
  sourceName: string;
  sourceType: 'demo_public_portal' | 'demo_employer' | 'demo_skill_council' | 'demo_civic_board';
  verificationStatus: VerificationStatus;
  isDemoData: boolean;
  status: 'active' | 'archived' | 'draft';
}

export interface TrackedApplicationDTO {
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

export interface UserSettingsDTO {
  accessibility: {
    largeText: boolean;
    highContrast: boolean;
    reducedMotion: boolean;
    preferredLanguage: 'en' | 'hi' | 'ta' | 'te' | 'mr' | 'bn';
  };
  privacy: {
    profileDiscoverable: boolean;
    showSavedActivityInInsights: boolean;
    allowModeBasedRecommendations: boolean;
  };
  notifications: {
    deadlineReminders: boolean;
    eligibilityAlerts: boolean;
    schemeUpdates: boolean;
    weeklyDigest: boolean;
  };
}
