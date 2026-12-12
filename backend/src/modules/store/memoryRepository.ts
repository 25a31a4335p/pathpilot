import { computeOpportunityContentHash } from '../../integrations/recruitment/connector.js';
import type {
  AccountRole,
  ApplicationStatus,
  OpportunityDTO,
  UserProfileDTO,
  UserSettingsDTO,
  VerificationStatus,
} from '../../types/domain.js';
import { ConflictError, NotFoundError } from '../../utils/errors.js';
import type { JobRoleDefinition } from './taxonomyRoles.js';
import type {
  BackendRepository,
  CreateOpportunityInput,
  EmployerQueryParams,
  IndustryOverviewDTO,
  JobRoleQueryParams,
  OpportunityQueryParams,
  ProfileUpdatePatch,
  StoredApplication,
  StoredAuditLog,
  StoredCareerPathway,
  StoredCourse,
  StoredNotification,
  StoredOrganization,
  StoredPasswordResetToken,
  StoredRefreshToken,
  StoredReportedListing,
  StoredResumeFile,
  StoredScheme,
  StoredSource,
  StoredUserRecord,
  StoredVerificationItem,
} from './repository.js';
import {
  CATEGORY_LABELS,
  COMMON_SKILLS,
  DEFAULT_QUALIFICATION_RANK,
  INDIA_INDUSTRIES_CATALOG,
  INDIA_JOB_ROLES_CATALOG,
  INDIA_SECTORS,
  INDIA_STATES_CATALOG,
  SEED_COURSES,
  SEED_OPPORTUNITIES,
  SEED_ORGS,
  SEED_PATHWAYS,
  SEED_REPORTS,
  SEED_SCHEMES,
  SEED_SOURCES,
  SEED_VERIFICATION_QUEUE,
  USER_MODE_LABELS,
} from './seedData.js';

export const DEFAULT_USER_SETTINGS: UserSettingsDTO = {
  accessibility: {
    largeText: false,
    highContrast: false,
    reducedMotion: false,
    preferredLanguage: 'en',
  },
  privacy: {
    profileDiscoverable: true,
    showSavedActivityInInsights: true,
    allowModeBasedRecommendations: true,
  },
  notifications: {
    deadlineReminders: true,
    eligibilityAlerts: true,
    schemeUpdates: true,
    weeklyDigest: false,
  },
};

export class MemoryRepository implements BackendRepository {
  private users = new Map<string, StoredUserRecord>();
  private refreshTokens = new Map<string, StoredRefreshToken>();
  private resetTokens = new Map<string, StoredPasswordResetToken>();
  private resumes = new Map<string, StoredResumeFile>();
  private opportunities: OpportunityDTO[] = structuredClone(SEED_OPPORTUNITIES);
  private applications: StoredApplication[] = [];
  private enrollments = new Map<string, string[]>();
  private notifications: StoredNotification[] = [];
  private pathways: StoredCareerPathway[] = structuredClone(SEED_PATHWAYS);
  private schemes: StoredScheme[] = structuredClone(SEED_SCHEMES);
  private courses: StoredCourse[] = structuredClone(SEED_COURSES);
  private organizations: StoredOrganization[] = structuredClone(SEED_ORGS);
  private sources: StoredSource[] = structuredClone(SEED_SOURCES);
  private verificationQueue: StoredVerificationItem[] = structuredClone(SEED_VERIFICATION_QUEUE);
  private reportedListings: StoredReportedListing[] = structuredClone(SEED_REPORTS);
  private auditLogs: StoredAuditLog[] = [];
  private consents: Array<{ userId: string; consentType: string; granted: boolean; ipAddress?: string }> = [];

  async findUserByEmail(email: string): Promise<StoredUserRecord | null> {
    const norm = email.trim().toLowerCase();
    for (const user of this.users.values()) {
      if (user.email.toLowerCase() === norm) return user;
    }
    return null;
  }

  async findUserById(id: string): Promise<StoredUserRecord | null> {
    return this.users.get(id) || null;
  }

  async createUser(input: {
    email: string;
    passwordHash: string;
    fullName: string;
    role?: AccountRole;
  }): Promise<StoredUserRecord> {
    const norm = input.email.trim().toLowerCase();
    const existing = await this.findUserByEmail(norm);
    if (existing) {
      throw new ConflictError('An account with this email already exists', 'EMAIL_EXISTS');
    }

    const id = `usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const today = new Date().toISOString().slice(0, 10);
    const role: AccountRole = input.role || 'user';

    const profile: UserProfileDTO = {
      id,
      fullName: input.fullName.trim(),
      email: norm,
      headline: 'Exploring verified opportunities across India',
      mode: 'job_seeker',
      role,
      onboardingCompleted: false,
      highestQualification: 'graduate',
      yearsOfExperience: 0,
      state: 'Maharashtra',
      district: 'Pune',
      city: 'Pune',
      preferredLocations: ['Maharashtra'],
      preferredSectors: ['Software & Digital Systems'],
      skills: [],
      languages: ['English', 'Hindi'],
      education: [],
      experience: [],
      certifications: [],
      updatedAt: today,
    };

    const record: StoredUserRecord = {
      id,
      email: norm,
      passwordHash: input.passwordHash,
      role,
      status: 'active',
      activeMode: 'job_seeker',
      onboardingCompleted: false,
      joinedAt: today,
      profile,
      settings: structuredClone(DEFAULT_USER_SETTINGS),
    };

    this.users.set(id, record);
    this.notifications.unshift({
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      userId: id,
      title: 'Welcome to PathPilot',
      body: 'Complete your mode selection and baseline profile to unlock eligibility checks.',
      category: 'system',
      createdAt: new Date().toISOString(),
      read: false,
      actionRoute: '/onboarding',
    });

    return record;
  }

  async updatePasswordHash(userId: string, passwordHash: string): Promise<void> {
    const user = this.users.get(userId);
    if (!user) throw new NotFoundError('User not found');
    user.passwordHash = passwordHash;
  }

  async updateProfile(userId: string, patch: ProfileUpdatePatch): Promise<UserProfileDTO> {
    const user = this.users.get(userId);
    if (!user) throw new NotFoundError('User not found');

    if (patch.mode) user.activeMode = patch.mode;
    if (patch.onboardingCompleted !== undefined) {
      user.onboardingCompleted = patch.onboardingCompleted;
    }

    user.profile = {
      ...user.profile,
      ...patch,
      role: user.role, // Never allow user-submitted role escalation via profile patch
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    return user.profile;
  }

  async saveRefreshToken(token: Omit<StoredRefreshToken, 'id'>): Promise<StoredRefreshToken> {
    const record: StoredRefreshToken = {
      id: `rt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ...token,
    };
    this.refreshTokens.set(record.tokenHash, record);
    return record;
  }

  async findRefreshTokenByHash(tokenHash: string): Promise<StoredRefreshToken | null> {
    return this.refreshTokens.get(tokenHash) || null;
  }

  async revokeRefreshToken(tokenId: string, replacedBy?: string): Promise<void> {
    for (const token of this.refreshTokens.values()) {
      if (token.id === tokenId) {
        token.revokedAt = new Date();
        if (replacedBy) token.replacedBy = replacedBy;
      }
    }
  }

  async revokeRefreshTokenFamily(familyId: string): Promise<void> {
    for (const token of this.refreshTokens.values()) {
      if (token.familyId === familyId && !token.revokedAt) {
        token.revokedAt = new Date();
      }
    }
  }

  async revokeAllUserRefreshTokens(userId: string): Promise<void> {
    for (const token of this.refreshTokens.values()) {
      if (token.userId === userId && !token.revokedAt) {
        token.revokedAt = new Date();
      }
    }
  }

  async savePasswordResetToken(token: Omit<StoredPasswordResetToken, 'id'>): Promise<void> {
    this.resetTokens.set(token.tokenHash, {
      id: `prt-${Date.now()}`,
      ...token,
    });
  }

  async consumePasswordResetToken(tokenHash: string): Promise<StoredPasswordResetToken | null> {
    const rec = this.resetTokens.get(tokenHash);
    if (!rec || rec.usedAt || rec.expiresAt.getTime() < Date.now()) {
      return null;
    }
    rec.usedAt = new Date();
    return rec;
  }

  async recordConsent(
    userId: string,
    consentType: string,
    granted: boolean,
    ipAddress?: string,
  ): Promise<void> {
    this.consents.push({ userId, consentType, granted, ipAddress });
  }

  async saveResumeRecord(
    input: Omit<StoredResumeFile, 'id' | 'uploadedAt'>,
  ): Promise<StoredResumeFile> {
    const rec: StoredResumeFile = {
      id: `res-${Date.now()}`,
      uploadedAt: new Date().toISOString().slice(0, 10),
      ...input,
    };
    this.resumes.set(input.userId, rec);
    const user = this.users.get(input.userId);
    if (user) {
      user.profile.resumeFileName = rec.originalName;
      user.profile.resumeUpdatedAt = rec.uploadedAt;
    }
    return rec;
  }

  async getResumeRecordByUser(userId: string): Promise<StoredResumeFile | null> {
    return this.resumes.get(userId) || null;
  }

  async deleteResumeByUser(userId: string): Promise<StoredResumeFile | null> {
    const existing = this.resumes.get(userId) || null;
    this.resumes.delete(userId);
    const user = this.users.get(userId);
    if (user) {
      user.profile.resumeFileName = undefined;
      user.profile.resumeUpdatedAt = undefined;
    }
    return existing;
  }

  async listOpportunities(params?: OpportunityQueryParams): Promise<OpportunityDTO[]> {
    let list = this.opportunities.filter((o) => params?.includeArchived || o.status === 'active');

    if (params) {
      if (params.query?.trim()) {
        const q = params.query.trim().toLowerCase();
        list = list.filter(
          (o) =>
            o.title.toLowerCase().includes(q) ||
            o.organization.toLowerCase().includes(q) ||
            o.sector.toLowerCase().includes(q) ||
            (o.subSectorName?.toLowerCase().includes(q) ?? false) ||
            (o.jobRoleTitle?.toLowerCase().includes(q) ?? false) ||
            o.city.toLowerCase().includes(q) ||
            o.state.toLowerCase().includes(q) ||
            o.requiredSkills.some((s) => s.toLowerCase().includes(q)),
        );
      }
      if (params.category && params.category !== 'all') {
        list = list.filter((o) => o.category === params.category);
      }
      if (params.sector) {
        list = list.filter((o) => o.sector === params.sector);
      }
      if (params.subSector) {
        const subQ = params.subSector.toLowerCase();
        list = list.filter((o) => (o.subSectorName || '').toLowerCase().includes(subQ));
      }
      if (params.jobRole) {
        const roleQ = params.jobRole.toLowerCase();
        list = list.filter(
          (o) =>
            (o.jobRoleTitle || '').toLowerCase().includes(roleQ) ||
            o.title.toLowerCase().includes(roleQ),
        );
      }
      if (params.employerName) {
        const empQ = params.employerName.toLowerCase();
        list = list.filter((o) => o.organization.toLowerCase().includes(empQ));
      }
      if (params.orgType) {
        const otQ = params.orgType.toLowerCase();
        list = list.filter((o) => (o.organizationType || '').toLowerCase().includes(otQ));
      }
      if (params.companySize) {
        const csQ = params.companySize.toLowerCase();
        list = list.filter((o) => (o.employerSize || '').toLowerCase().includes(csQ));
      }
      if (params.state) {
        list = list.filter((o) => o.state === params.state);
      }
      if (params.district) {
        list = list.filter((o) => o.district === params.district);
      }
      if (params.city) {
        const cityQ = params.city.toLowerCase();
        list = list.filter((o) => o.city.toLowerCase().includes(cityQ));
      }
      if (params.qualification && params.qualification !== 'all') {
        const selectedRank = DEFAULT_QUALIFICATION_RANK[params.qualification];
        list = list.filter(
          (o) => DEFAULT_QUALIFICATION_RANK[o.eligibility.minQualification] <= selectedRank,
        );
      }
      if (params.experienceBand && params.experienceBand !== 'all') {
        list = list.filter((o) => {
          const min = o.eligibility.minExperienceYears;
          if (params.experienceBand === 'fresher') return min === 0;
          if (params.experienceBand === '1_3') return min <= 3;
          if (params.experienceBand === '3_7') return min >= 2 && min <= 7;
          return min >= 5;
        });
      }
      if (params.skill) {
        const skLower = params.skill.toLowerCase();
        list = list.filter(
          (o) =>
            o.requiredSkills.some((s) => s.toLowerCase().includes(skLower)) ||
            o.preferredSkills.some((s) => s.toLowerCase().includes(skLower)),
        );
      }
      if (params.workMode && params.workMode !== 'all') {
        list = list.filter((o) => o.workMode === params.workMode);
      }
      if (params.minMonthlyINR && params.minMonthlyINR > 0) {
        list = list.filter((o) => o.maxCompensationMonthlyINR >= params.minMonthlyINR!);
      }
      if (params.deadlineWithinDays && params.deadlineWithinDays !== 'all') {
        const limit = params.deadlineWithinDays;
        const now = Date.now();
        list = list.filter((o) => {
          const days = Math.ceil((new Date(o.deadline).getTime() - now) / (1000 * 60 * 60 * 24));
          return days >= 0 && days <= limit;
        });
      }

      if (params.sortBy === 'deadline_soonest') {
        list = [...list].sort(
          (a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime(),
        );
      } else if (params.sortBy === 'compensation_desc') {
        list = [...list].sort((a, b) => b.maxCompensationMonthlyINR - a.maxCompensationMonthlyINR);
      } else if (params.sortBy === 'newest') {
        list = [...list].sort(
          (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
        );
      }
    }

    return list;
  }

  async getOpportunityById(id: string): Promise<OpportunityDTO | null> {
    return this.opportunities.find((o) => o.id === id) || null;
  }

  async createOpportunity(
    actorEmail: string,
    input: CreateOpportunityInput,
  ): Promise<OpportunityDTO> {
    const hash = computeOpportunityContentHash({
      title: input.title,
      organizationName: input.organization,
      category: input.category,
      deadline: input.deadline,
    });
    const duplicate = this.opportunities.find(
      (o) =>
        o.title.toLowerCase() === input.title.trim().toLowerCase() &&
        o.organization.toLowerCase() === input.organization.trim().toLowerCase(),
    );
    if (duplicate) {
      throw new ConflictError('A similar opportunity already exists for this organization');
    }
    void hash;

    const created: OpportunityDTO = {
      id: `opp-${Date.now()}`,
      title: input.title.trim(),
      organization: input.organization.trim(),
      category: input.category,
      sector: input.sector,
      state: input.state,
      district: input.district,
      city: input.city,
      workMode: input.workMode,
      compensationLabel: input.compensationLabel,
      minCompensationMonthlyINR: 25000,
      maxCompensationMonthlyINR: 45000,
      deadline: input.deadline,
      publishedAt: new Date().toISOString().slice(0, 10),
      sourceUrl: input.sourceUrl,
      summary: input.summary,
      responsibilities: ['Added via PathPilot Admin Console'],
      requiredSkills: ['Project Coordination'],
      preferredSkills: [],
      targetModes: ['job_seeker', 'student'],
      eligibility: {
        minQualification: 'graduate',
        minExperienceYears: 0,
        mandatoryCriteria: ['Created via administrative interface'],
      },
      sourceName: input.sourceName,
      sourceType: 'demo_employer',
      verificationStatus: 'pending_review',
      isDemoData: true,
      status: 'active',
    };

    this.opportunities.unshift(created);
    this.verificationQueue.unshift({
      id: `vq-${Date.now()}`,
      opportunityId: created.id,
      title: created.title,
      organization: created.organization,
      category: created.category,
      submittedBy: actorEmail,
      submittedAt: created.publishedAt,
      sourceName: created.sourceName,
      status: 'pending_review',
    });
    this.auditLogs.unshift({
      id: `aud-${Date.now()}`,
      actor: actorEmail,
      action: 'Created opportunity listing',
      targetType: 'opportunity',
      targetLabel: created.title,
      timestamp: new Date().toISOString(),
      outcome: 'success',
    });

    return created;
  }

  async toggleOpportunityStatus(
    actorEmail: string,
    opportunityId: string,
  ): Promise<OpportunityDTO | null> {
    const opp = this.opportunities.find((o) => o.id === opportunityId);
    if (!opp) return null;
    opp.status = opp.status === 'active' ? 'archived' : 'active';
    this.auditLogs.unshift({
      id: `aud-${Date.now()}`,
      actor: actorEmail,
      action: `Changed listing status to ${opp.status}`,
      targetType: 'opportunity',
      targetLabel: opp.title,
      timestamp: new Date().toISOString(),
      outcome: 'success',
    });
    return opp;
  }

  async listApplications(userId: string): Promise<StoredApplication[]> {
    return this.applications.filter((a) => a.userId === userId);
  }

  async getApplicationById(userId: string, appId: string): Promise<StoredApplication | null> {
    return this.applications.find((a) => a.id === appId && a.userId === userId) || null;
  }

  async toggleSaveOpportunity(
    userId: string,
    opportunityId: string,
  ): Promise<{ saved: boolean; items: StoredApplication[] }> {
    const opp = await this.getOpportunityById(opportunityId);
    if (!opp) throw new NotFoundError('Opportunity not found');

    const existing = this.applications.find(
      (a) => a.userId === userId && a.opportunityId === opportunityId,
    );
    if (existing && existing.status === 'saved') {
      this.applications = this.applications.filter((a) => a.id !== existing.id);
      return { saved: false, items: await this.listApplications(userId) };
    }
    if (existing) {
      return { saved: true, items: await this.listApplications(userId) };
    }

    this.applications.unshift({
      id: `app-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      userId,
      opportunityId: opp.id,
      opportunityTitle: opp.title,
      organization: opp.organization,
      categoryLabel: CATEGORY_LABELS[opp.category],
      deadline: opp.deadline,
      status: 'saved',
      notes: '',
      updatedAt: new Date().toISOString().slice(0, 10),
    });

    return { saved: true, items: await this.listApplications(userId) };
  }

  async markAppliedOrCreate(userId: string, opportunityId: string): Promise<StoredApplication[]> {
    const opp = await this.getOpportunityById(opportunityId);
    if (!opp) throw new NotFoundError('Opportunity not found');

    const today = new Date().toISOString().slice(0, 10);
    const existing = this.applications.find(
      (a) => a.userId === userId && a.opportunityId === opportunityId,
    );
    if (existing) {
      existing.status = 'applied';
      existing.appliedAt = existing.appliedAt || today;
      existing.updatedAt = today;
    } else {
      this.applications.unshift({
        id: `app-${Date.now()}`,
        userId,
        opportunityId: opp.id,
        opportunityTitle: opp.title,
        organization: opp.organization,
        categoryLabel: CATEGORY_LABELS[opp.category],
        deadline: opp.deadline,
        status: 'applied',
        notes: 'Applied via PathPilot Explorer',
        appliedAt: today,
        updatedAt: today,
      });
    }

    return this.listApplications(userId);
  }

  async updateApplication(
    userId: string,
    appId: string,
    patch: {
      status: ApplicationStatus;
      notes: string;
      reminderDate?: string;
      reminderText?: string;
    },
  ): Promise<StoredApplication[] | null> {
    const app = this.applications.find((a) => a.id === appId && a.userId === userId);
    if (!app) return null;

    const today = new Date().toISOString().slice(0, 10);
    app.status = patch.status;
    app.notes = patch.notes;
    app.reminderDate = patch.reminderDate || undefined;
    app.reminderText = patch.reminderText || undefined;
    if (patch.status === 'applied' && !app.appliedAt) {
      app.appliedAt = today;
    }
    app.updatedAt = today;
    return this.listApplications(userId);
  }

  async removeApplication(userId: string, appId: string): Promise<boolean> {
    const index = this.applications.findIndex((a) => a.id === appId && a.userId === userId);
    if (index === -1) return false;
    this.applications.splice(index, 1);
    return true;
  }

  async createReport(input: {
    opportunityId: string;
    reason: string;
    details: string;
    reportedById?: string;
    reportedByEmail: string;
  }): Promise<void> {
    const opp = await this.getOpportunityById(input.opportunityId);
    if (!opp) throw new NotFoundError('Opportunity not found');
    this.reportedListings.unshift({
      id: `rep-${Date.now()}`,
      opportunityId: opp.id,
      opportunityTitle: opp.title,
      reason: input.reason,
      reportedBy: input.reportedByEmail,
      reportedAt: new Date().toISOString().slice(0, 10),
      details: input.details,
      resolutionStatus: 'open',
    });
  }

  async listCareerPathways(): Promise<StoredCareerPathway[]> {
    return this.pathways;
  }

  async listSchemes(): Promise<StoredScheme[]> {
    return this.schemes;
  }

  async listScholarships(): Promise<StoredScheme[]> {
    return this.schemes.filter((s) => s.kind === 'scholarship');
  }

  async listCourses(): Promise<StoredCourse[]> {
    return this.courses;
  }

  async getEnrolledCourseIds(userId: string): Promise<string[]> {
    return this.enrollments.get(userId) || [];
  }

  async toggleCourseEnrollment(userId: string, courseId: string): Promise<string[]> {
    const exists = this.courses.some((c) => c.id === courseId);
    if (!exists) throw new NotFoundError('Learning resource not found');
    const current = this.enrollments.get(userId) || [];
    const next = current.includes(courseId)
      ? current.filter((id) => id !== courseId)
      : [...current, courseId];
    this.enrollments.set(userId, next);
    return next;
  }

  async listNotifications(userId: string): Promise<StoredNotification[]> {
    return this.notifications.filter((n) => n.userId === userId);
  }

  async markAllNotificationsRead(userId: string): Promise<StoredNotification[]> {
    this.notifications.forEach((n) => {
      if (n.userId === userId) n.read = true;
    });
    return this.listNotifications(userId);
  }

  async getSettings(userId: string): Promise<UserSettingsDTO> {
    const user = this.users.get(userId);
    if (!user) throw new NotFoundError('User not found');
    return user.settings;
  }

  async updateSettings(userId: string, settings: UserSettingsDTO): Promise<UserSettingsDTO> {
    const user = this.users.get(userId);
    if (!user) throw new NotFoundError('User not found');
    user.settings = settings;
    return settings;
  }

  async listStatesAndDistricts(): Promise<Record<string, string[]>> {
    return Object.fromEntries(INDIA_STATES_CATALOG.map((s) => [s.name, s.districts]));
  }

  async listSectors(): Promise<string[]> {
    return INDIA_SECTORS;
  }

  async listSkills(): Promise<string[]> {
    return COMMON_SKILLS;
  }

  async listIndustries(): Promise<IndustryOverviewDTO[]> {
    return INDIA_INDUSTRIES_CATALOG.map((ind) => ({
      name: ind.name,
      slug: ind.slug,
      displayOrder: ind.displayOrder,
      description: ind.description,
      subSectors: ind.subSectors,
      roleCount: INDIA_JOB_ROLES_CATALOG.filter((r) => r.sectorName === ind.name).length,
    }));
  }

  async listJobRoles(params?: JobRoleQueryParams): Promise<JobRoleDefinition[]> {
    let list = [...INDIA_JOB_ROLES_CATALOG];
    if (!params) return list;
    if (params.q?.trim()) {
      const q = params.q.trim().toLowerCase();
      list = list.filter(
        (r) =>
          r.standardTitle.toLowerCase().includes(q) ||
          r.alternativeTitles.some((a) => a.toLowerCase().includes(q)) ||
          r.sectorName.toLowerCase().includes(q) ||
          r.subSectorName.toLowerCase().includes(q) ||
          r.jobFamily.toLowerCase().includes(q) ||
          r.technicalSkills.some((s) => s.toLowerCase().includes(q)) ||
          r.searchKeywords.some((k) => k.toLowerCase().includes(q)),
      );
    }
    if (params.industry) {
      list = list.filter(
        (r) => r.sectorName === params.industry || r.sectorName.toLowerCase().includes(params.industry!.toLowerCase()),
      );
    }
    if (params.subSector) {
      const subQ = params.subSector.toLowerCase();
      list = list.filter((r) => r.subSectorName.toLowerCase().includes(subQ));
    }
    if (params.experienceLevel) {
      const expQ = params.experienceLevel.toLowerCase();
      list = list.filter((r) => r.experienceLevel.toLowerCase().includes(expQ));
    }
    if (params.qualification) {
      const qualQ = params.qualification.toLowerCase();
      list = list.filter(
        (r) =>
          r.educationalQualifications.some((eq) => eq.toLowerCase().includes(qualQ)) ||
          r.degreeDiplomaPathways.some((dp) => dp.toLowerCase().includes(qualQ)),
      );
    }
    if (params.employmentType) {
      const etQ = params.employmentType.toLowerCase();
      list = list.filter((r) => r.employmentTypes.some((et) => et.toLowerCase().includes(etQ)));
    }
    if (params.mode) {
      list = list.filter((r) => r.recommendedModes.includes(params.mode!));
    }
    return list;
  }

  async getJobRoleBySlugOrId(slugOrId: string): Promise<JobRoleDefinition | null> {
    return (
      INDIA_JOB_ROLES_CATALOG.find((r) => r.slug === slugOrId || r.id === slugOrId) || null
    );
  }

  async listEmployers(params?: EmployerQueryParams): Promise<StoredOrganization[]> {
    let list = this.organizations.map((org) => ({
      ...org,
      activeListingsCount: this.opportunities.filter(
        (opp) => opp.organization === org.name && opp.status === 'active',
      ).length,
    }));
    if (!params) return list;
    if (params.q?.trim()) {
      const q = params.q.trim().toLowerCase();
      list = list.filter(
        (o) =>
          o.name.toLowerCase().includes(q) ||
          o.sector.toLowerCase().includes(q) ||
          o.orgType.toLowerCase().includes(q) ||
          (o.headquartersCity || '').toLowerCase().includes(q) ||
          o.state.toLowerCase().includes(q),
      );
    }
    if (params.industry) {
      list = list.filter((o) => o.sector === params.industry);
    }
    if (params.orgType) {
      const ot = params.orgType.toLowerCase();
      list = list.filter((o) => o.orgType.toLowerCase().includes(ot));
    }
    if (params.companySize) {
      const cs = params.companySize.toLowerCase();
      list = list.filter((o) => (o.companySize || '').toLowerCase().includes(cs));
    }
    if (params.state) {
      list = list.filter((o) => o.state === params.state);
    }
    if (params.verificationTier) {
      list = list.filter((o) => o.verificationTier === params.verificationTier);
    }
    return list;
  }

  async getEmployerById(
    id: string,
  ): Promise<{ employer: StoredOrganization; opportunities: OpportunityDTO[] } | null> {
    const employer = this.organizations.find((o) => o.id === id || o.slug === id);
    if (!employer) return null;
    const opportunities = this.opportunities.filter(
      (opp) => opp.organization === employer.name && opp.status === 'active',
    );
    return {
      employer: { ...employer, activeListingsCount: opportunities.length },
      opportunities,
    };
  }

  async getAdminSnapshot() {
    return {
      opportunities: this.opportunities,
      organizations: this.organizations,
      sources: this.sources,
      verificationQueue: this.verificationQueue,
      reportedListings: this.reportedListings,
      users: Array.from(this.users.values()).map((u) => ({
        id: u.id,
        fullName: u.profile.fullName,
        email: u.email,
        mode: USER_MODE_LABELS[u.activeMode],
        role: u.role,
        state: u.profile.state,
        status: u.status,
        joinedAt: u.joinedAt,
      })),
      auditLogs: this.auditLogs,
    };
  }

  async updateVerificationStatus(
    actorEmail: string,
    queueId: string,
    status: VerificationStatus,
  ): Promise<void> {
    const item = this.verificationQueue.find((q) => q.id === queueId);
    if (!item) throw new NotFoundError('Verification item not found');
    item.status = status;
    const opp = this.opportunities.find((o) => o.id === item.opportunityId);
    if (opp) {
      opp.verificationStatus = status;
      opp.lastVerifiedAt = new Date().toISOString().slice(0, 10);
    }
    this.auditLogs.unshift({
      id: `aud-${Date.now()}`,
      actor: actorEmail,
      action: `Updated verification status to ${status}`,
      targetType: 'opportunity',
      targetLabel: item.title,
      timestamp: new Date().toISOString(),
      outcome: 'success',
    });
  }

  async resolveReport(
    actorEmail: string,
    reportId: string,
    resolution: 'resolved_removed' | 'dismissed',
  ): Promise<void> {
    const report = this.reportedListings.find((r) => r.id === reportId);
    if (!report) throw new NotFoundError('Report not found');
    report.resolutionStatus = resolution;
    if (resolution === 'resolved_removed') {
      const opp = this.opportunities.find((o) => o.id === report.opportunityId);
      if (opp) opp.status = 'archived';
    }
    this.auditLogs.unshift({
      id: `aud-${Date.now()}`,
      actor: actorEmail,
      action: `Marked report as ${resolution}`,
      targetType: 'report',
      targetLabel: report.opportunityTitle,
      timestamp: new Date().toISOString(),
      outcome: 'success',
    });
  }

  async toggleSourceStatus(actorEmail: string, sourceId: string): Promise<void> {
    const source = this.sources.find((s) => s.id === sourceId);
    if (!source) throw new NotFoundError('Source not found');
    source.status = source.status === 'active' ? 'paused' : 'active';
    this.auditLogs.unshift({
      id: `aud-${Date.now()}`,
      actor: actorEmail,
      action: `Set source status to ${source.status}`,
      targetType: 'source',
      targetLabel: source.name,
      timestamp: new Date().toISOString(),
      outcome: 'success',
    });
  }

  async toggleUserStatus(actorEmail: string, targetUserId: string): Promise<void> {
    const user = this.users.get(targetUserId);
    if (!user) throw new NotFoundError('User not found');
    user.status = user.status === 'active' ? 'suspended' : 'active';
    this.auditLogs.unshift({
      id: `aud-${Date.now()}`,
      actor: actorEmail,
      action: `Updated user account status to ${user.status}`,
      targetType: 'user',
      targetLabel: user.email,
      timestamp: new Date().toISOString(),
      outcome: 'success',
    });
  }
}
