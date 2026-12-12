import type {
  AccountRole,
  AccountStatus,
  ApplicationStatus,
  CertificationDTO,
  EducationDTO,
  ExperienceDTO,
  OpportunityCategory,
  OpportunityDTO,
  QualificationLevel,
  UserMode,
  UserProfileDTO,
  UserSettingsDTO,
  VerificationStatus,
  WorkMode,
} from '../../types/domain.js';

export interface StoredUserRecord {
  id: string;
  email: string;
  passwordHash: string;
  role: AccountRole;
  status: AccountStatus;
  activeMode: UserMode;
  onboardingCompleted: boolean;
  joinedAt: string;
  profile: UserProfileDTO;
  settings: UserSettingsDTO;
}

export interface StoredRefreshToken {
  id: string;
  userId: string;
  tokenHash: string;
  familyId: string;
  expiresAt: Date;
  revokedAt: Date | null;
  replacedBy: string | null;
  userAgent?: string;
  ipAddress?: string;
}

export interface StoredPasswordResetToken {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  usedAt: Date | null;
}

export interface StoredResumeFile {
  id: string;
  userId: string;
  originalName: string;
  storageKey: string;
  mimeType: string;
  sizeBytes: number;
  sha256: string;
  uploadedAt: string;
}

export interface StoredApplication {
  id: string;
  userId: string;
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

export interface StoredNotification {
  id: string;
  userId: string;
  title: string;
  body: string;
  category: 'deadline' | 'eligibility' | 'scheme' | 'system' | 'application';
  createdAt: string;
  read: boolean;
  actionRoute?: string;
}

export interface StoredCareerPathway {
  id: string;
  title: string;
  sector: string;
  description: string;
  targetModes: UserMode[];
  entryQualification: QualificationLevel;
  typicalSalaryRangeINR: string;
  demandOutlook: 'High Growth' | 'Steady Demand' | 'Emerging';
  coreSkills: string[];
  stages: { stage: string; duration: string; focus: string }[];
  nextSteps: string[];
  isDemoData: boolean;
}

export interface StoredCourse {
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
  isDemoData: boolean;
}

export interface StoredScheme {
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
  isDemoData: boolean;
}

export interface StoredOrganization {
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

export interface StoredSource {
  id: string;
  name: string;
  domain: string;
  feedType: string;
  cadence: string;
  lastCheckedAt: string;
  trustScore: number;
  status: 'active' | 'paused';
}

export interface StoredVerificationItem {
  id: string;
  opportunityId: string;
  title: string;
  organization: string;
  category: OpportunityCategory;
  submittedBy: string;
  submittedAt: string;
  sourceName: string;
  status: VerificationStatus;
  reviewerNote?: string;
}

export interface StoredReportedListing {
  id: string;
  opportunityId: string;
  opportunityTitle: string;
  reason: string;
  reportedBy: string;
  reportedAt: string;
  details: string;
  resolutionStatus: 'open' | 'resolved_removed' | 'dismissed';
}

export interface StoredAuditLog {
  id: string;
  actor: string;
  action: string;
  targetType: 'opportunity' | 'organization' | 'source' | 'user' | 'report';
  targetLabel: string;
  timestamp: string;
  outcome: 'success' | 'rejected';
}

export interface ProfileUpdatePatch {
  fullName?: string;
  phone?: string;
  headline?: string;
  mode?: UserMode;
  onboardingCompleted?: boolean;
  highestQualification?: QualificationLevel;
  yearsOfExperience?: number;
  careerBreakYears?: number;
  state?: string;
  district?: string;
  city?: string;
  preferredLocations?: string[];
  preferredSectors?: string[];
  skills?: string[];
  languages?: string[];
  education?: EducationDTO[];
  experience?: ExperienceDTO[];
  certifications?: CertificationDTO[];
  resumeFileName?: string;
  resumeUpdatedAt?: string;
  resumeSummary?: string;
}

export interface OpportunityQueryParams {
  query?: string;
  category?: OpportunityCategory | 'all';
  sector?: string;
  subSector?: string;
  jobRole?: string;
  employerName?: string;
  orgType?: string;
  companySize?: string;
  state?: string;
  district?: string;
  city?: string;
  qualification?: QualificationLevel | 'all';
  experienceBand?: 'all' | 'fresher' | '1_3' | '3_7' | '7_plus';
  skill?: string;
  workMode?: WorkMode | 'all';
  minMonthlyINR?: number;
  deadlineWithinDays?: number | 'all';
  sortBy?: 'relevance' | 'deadline_soonest' | 'compensation_desc' | 'newest';
  includeArchived?: boolean;
}

export interface IndustryOverviewDTO {
  name: string;
  slug: string;
  displayOrder: number;
  description: string;
  subSectors: string[];
  roleCount: number;
}

export interface JobRoleQueryParams {
  q?: string;
  industry?: string;
  subSector?: string;
  experienceLevel?: string;
  qualification?: string;
  employmentType?: string;
  mode?: UserMode;
}

export interface EmployerQueryParams {
  q?: string;
  industry?: string;
  orgType?: string;
  companySize?: string;
  state?: string;
  verificationTier?: string;
}

export interface CreateOpportunityInput {
  title: string;
  organization: string;
  category: OpportunityCategory;
  sector: string;
  state: string;
  district: string;
  city: string;
  workMode: WorkMode;
  compensationLabel: string;
  deadline: string;
  sourceName: string;
  summary: string;
  sourceUrl?: string;
}

export interface BackendRepository {
  // Users & Auth
  findUserByEmail(email: string): Promise<StoredUserRecord | null>;
  findUserById(id: string): Promise<StoredUserRecord | null>;
  createUser(input: {
    email: string;
    passwordHash: string;
    fullName: string;
    role?: AccountRole;
  }): Promise<StoredUserRecord>;
  updatePasswordHash(userId: string, passwordHash: string): Promise<void>;
  updateProfile(userId: string, patch: ProfileUpdatePatch): Promise<UserProfileDTO>;

  // Refresh & Reset Tokens
  saveRefreshToken(token: Omit<StoredRefreshToken, 'id'>): Promise<StoredRefreshToken>;
  findRefreshTokenByHash(tokenHash: string): Promise<StoredRefreshToken | null>;
  revokeRefreshToken(tokenId: string, replacedBy?: string): Promise<void>;
  revokeRefreshTokenFamily(familyId: string): Promise<void>;
  revokeAllUserRefreshTokens(userId: string): Promise<void>;
  savePasswordResetToken(token: Omit<StoredPasswordResetToken, 'id'>): Promise<void>;
  consumePasswordResetToken(tokenHash: string): Promise<StoredPasswordResetToken | null>;

  // Consent
  recordConsent(userId: string, consentType: string, granted: boolean, ipAddress?: string): Promise<void>;

  // Resumes
  saveResumeRecord(input: Omit<StoredResumeFile, 'id' | 'uploadedAt'>): Promise<StoredResumeFile>;
  getResumeRecordByUser(userId: string): Promise<StoredResumeFile | null>;
  deleteResumeByUser(userId: string): Promise<StoredResumeFile | null>;

  // Opportunities
  listOpportunities(params?: OpportunityQueryParams): Promise<OpportunityDTO[]>;
  getOpportunityById(id: string): Promise<OpportunityDTO | null>;
  createOpportunity(actorEmail: string, input: CreateOpportunityInput): Promise<OpportunityDTO>;
  toggleOpportunityStatus(actorEmail: string, opportunityId: string): Promise<OpportunityDTO | null>;

  // Applications
  listApplications(userId: string): Promise<StoredApplication[]>;
  getApplicationById(userId: string, appId: string): Promise<StoredApplication | null>;
  toggleSaveOpportunity(
    userId: string,
    opportunityId: string,
  ): Promise<{ saved: boolean; items: StoredApplication[] }>;
  markAppliedOrCreate(userId: string, opportunityId: string): Promise<StoredApplication[]>;
  updateApplication(
    userId: string,
    appId: string,
    patch: {
      status: ApplicationStatus;
      notes: string;
      reminderDate?: string;
      reminderText?: string;
    },
  ): Promise<StoredApplication[] | null>;
  removeApplication(userId: string, appId: string): Promise<boolean>;

  // Reports
  createReport(input: {
    opportunityId: string;
    reason: string;
    details: string;
    reportedById?: string;
    reportedByEmail: string;
  }): Promise<void>;

  // Career, Schemes, Learning
  listCareerPathways(): Promise<StoredCareerPathway[]>;
  listSchemes(): Promise<StoredScheme[]>;
  listScholarships(): Promise<StoredScheme[]>;
  listCourses(): Promise<StoredCourse[]>;
  getEnrolledCourseIds(userId: string): Promise<string[]>;
  toggleCourseEnrollment(userId: string, courseId: string): Promise<string[]>;

  // Notifications & Settings
  listNotifications(userId: string): Promise<StoredNotification[]>;
  markAllNotificationsRead(userId: string): Promise<StoredNotification[]>;
  getSettings(userId: string): Promise<UserSettingsDTO>;
  updateSettings(userId: string, settings: UserSettingsDTO): Promise<UserSettingsDTO>;

  // Reference Data, Taxonomy & Employers
  listStatesAndDistricts(): Promise<Record<string, string[]>>;
  listSectors(): Promise<string[]>;
  listSkills(): Promise<string[]>;
  listIndustries(): Promise<IndustryOverviewDTO[]>;
  listJobRoles(params?: JobRoleQueryParams): Promise<import('./taxonomyRoles.js').JobRoleDefinition[]>;
  getJobRoleBySlugOrId(slugOrId: string): Promise<import('./taxonomyRoles.js').JobRoleDefinition | null>;
  listEmployers(params?: EmployerQueryParams): Promise<StoredOrganization[]>;
  getEmployerById(id: string): Promise<{ employer: StoredOrganization; opportunities: OpportunityDTO[] } | null>;

  // Admin
  getAdminSnapshot(): Promise<{
    opportunities: OpportunityDTO[];
    organizations: StoredOrganization[];
    sources: StoredSource[];
    verificationQueue: StoredVerificationItem[];
    reportedListings: StoredReportedListing[];
    users: Array<{
      id: string;
      fullName: string;
      email: string;
      mode: string;
      role: AccountRole;
      state: string;
      status: AccountStatus;
      joinedAt: string;
    }>;
    auditLogs: StoredAuditLog[];
  }>;
  updateVerificationStatus(
    actorEmail: string,
    queueId: string,
    status: VerificationStatus,
  ): Promise<void>;
  resolveReport(
    actorEmail: string,
    reportId: string,
    resolution: 'resolved_removed' | 'dismissed',
  ): Promise<void>;
  toggleSourceStatus(actorEmail: string, sourceId: string): Promise<void>;
  toggleUserStatus(actorEmail: string, targetUserId: string): Promise<void>;
}
