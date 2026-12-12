import type {
  AccountRole,
  AccountStatus,
  ApplicationStatus,
  OpportunityCategory,
  OpportunityStatus,
  QualificationLevel as PrismaQual,
  UserMode,
  VerificationStatus,
  WorkMode,
} from '@prisma/client';
import { computeOpportunityContentHash } from '../../integrations/recruitment/connector.js';
import type {
  OpportunityDTO,
  QualificationLevel,
  UserProfileDTO,
  UserSettingsDTO,
} from '../../types/domain.js';
import { ConflictError, NotFoundError } from '../../utils/errors.js';
import { getPrisma } from '../../utils/prisma.js';
import { DEFAULT_USER_SETTINGS } from './memoryRepository.js';
import type {
  BackendRepository,
  CreateOpportunityInput,
  EmployerQueryParams,
  IndustryOverviewDTO,
  JobRoleQueryParams,
  OpportunityQueryParams,
  ProfileUpdatePatch,
  StoredApplication,
  StoredNotification,
  StoredOrganization,
  StoredPasswordResetToken,
  StoredRefreshToken,
  StoredResumeFile,
  StoredUserRecord,
} from './repository.js';
import { CATEGORY_LABELS, DEFAULT_QUALIFICATION_RANK, USER_MODE_LABELS } from './seedData.js';
import type { JobRoleDefinition } from './taxonomyRoles.js';

function toDomainQualification(q: PrismaQual): QualificationLevel {
  if (q === 'tenth_pass') return '10th_pass';
  if (q === 'twelfth_pass') return '12th_pass';
  return q;
}

function toPrismaQualification(q: QualificationLevel): PrismaQual {
  if (q === '10th_pass') return 'tenth_pass';
  if (q === '12th_pass') return 'twelfth_pass';
  return q;
}

export class PrismaRepository implements BackendRepository {
  private readonly prisma = getPrisma();

  private mapUserRecord(row: {
    id: string;
    email: string;
    role: AccountRole;
    status: AccountStatus;
    activeMode: UserMode;
    onboardingCompleted: boolean;
    createdAt: Date;
    credential: { passwordHash: string } | null;
    profile: {
      fullName: string;
      phone: string | null;
      headline: string;
      highestQualification: PrismaQual;
      yearsOfExperience: number;
      careerBreakYears: number | null;
      state: string;
      district: string;
      city: string;
      preferredLocations: string[];
      preferredSectors: string[];
      languages: string[];
      resumeSummary: string | null;
      updatedAt: Date;
      skills: Array<{ skill: { name: string } }>;
      education: Array<{
        id: string;
        level: PrismaQual;
        degreeOrCourse: string;
        institution: string;
        fieldOfStudy: string;
        completionYear: string;
        scoreOrGrade: string | null;
      }>;
      experience: Array<{
        id: string;
        title: string;
        organization: string;
        sector: string;
        startYear: string;
        endYear: string;
        isCurrent: boolean;
        summary: string;
      }>;
      certifications: Array<{
        id: string;
        name: string;
        issuer: string;
        credentialYear: string;
        status: 'completed' | 'in_progress' | 'planned';
      }>;
    } | null;
    resumeFiles: Array<{ originalName: string; uploadedAt: Date }>;
    settings: {
      largeText: boolean;
      highContrast: boolean;
      reducedMotion: boolean;
      preferredLanguage: string;
      profileDiscoverable: boolean;
      showSavedActivity: boolean;
      allowModeRecommendations: boolean;
      deadlineReminders: boolean;
      eligibilityAlerts: boolean;
      schemeUpdates: boolean;
      weeklyDigest: boolean;
    } | null;
  }): StoredUserRecord {
    const p = row.profile;
    const latestResume = row.resumeFiles[0];
    const profile: UserProfileDTO = {
      id: row.id,
      fullName: p?.fullName || row.email,
      email: row.email,
      phone: p?.phone || undefined,
      headline: p?.headline || 'Exploring verified opportunities across India',
      mode: row.activeMode,
      role: row.role,
      onboardingCompleted: row.onboardingCompleted,
      highestQualification: toDomainQualification(p?.highestQualification || 'graduate'),
      yearsOfExperience: p?.yearsOfExperience ?? 0,
      careerBreakYears: p?.careerBreakYears ?? undefined,
      state: p?.state || 'Maharashtra',
      district: p?.district || 'Pune',
      city: p?.city || 'Pune',
      preferredLocations: p?.preferredLocations || [],
      preferredSectors: p?.preferredSectors || [],
      skills: p?.skills.map((s) => s.skill.name) || [],
      languages: p?.languages || ['English', 'Hindi'],
      education:
        p?.education.map((e) => ({
          id: e.id,
          level: toDomainQualification(e.level),
          degreeOrCourse: e.degreeOrCourse,
          institution: e.institution,
          fieldOfStudy: e.fieldOfStudy,
          completionYear: e.completionYear,
          scoreOrGrade: e.scoreOrGrade || undefined,
        })) || [],
      experience: p?.experience || [],
      certifications: p?.certifications || [],
      resumeFileName: latestResume?.originalName,
      resumeUpdatedAt: latestResume?.uploadedAt.toISOString().slice(0, 10),
      resumeSummary: p?.resumeSummary || undefined,
      updatedAt: (p?.updatedAt || row.createdAt).toISOString().slice(0, 10),
    };

    const s = row.settings;
    const settings: UserSettingsDTO = s
      ? {
          accessibility: {
            largeText: s.largeText,
            highContrast: s.highContrast,
            reducedMotion: s.reducedMotion,
            preferredLanguage: s.preferredLanguage as UserSettingsDTO['accessibility']['preferredLanguage'],
          },
          privacy: {
            profileDiscoverable: s.profileDiscoverable,
            showSavedActivityInInsights: s.showSavedActivity,
            allowModeBasedRecommendations: s.allowModeRecommendations,
          },
          notifications: {
            deadlineReminders: s.deadlineReminders,
            eligibilityAlerts: s.eligibilityAlerts,
            schemeUpdates: s.schemeUpdates,
            weeklyDigest: s.weeklyDigest,
          },
        }
      : structuredClone(DEFAULT_USER_SETTINGS);

    return {
      id: row.id,
      email: row.email,
      passwordHash: row.credential?.passwordHash || '',
      role: row.role,
      status: row.status,
      activeMode: row.activeMode,
      onboardingCompleted: row.onboardingCompleted,
      joinedAt: row.createdAt.toISOString().slice(0, 10),
      profile,
      settings,
    };
  }

  private userInclude = {
    credential: true,
    settings: true,
    resumeFiles: { orderBy: { uploadedAt: 'desc' as const }, take: 1 },
    profile: {
      include: {
        education: true,
        experience: true,
        certifications: true,
        skills: { include: { skill: true } },
      },
    },
  };

  async findUserByEmail(email: string): Promise<StoredUserRecord | null> {
    const row = await this.prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
      include: this.userInclude,
    });
    return row ? this.mapUserRecord(row) : null;
  }

  async findUserById(id: string): Promise<StoredUserRecord | null> {
    const row = await this.prisma.user.findUnique({
      where: { id },
      include: this.userInclude,
    });
    return row ? this.mapUserRecord(row) : null;
  }

  async createUser(input: {
    email: string;
    passwordHash: string;
    fullName: string;
    role?: AccountRole;
  }): Promise<StoredUserRecord> {
    const norm = input.email.trim().toLowerCase();
    const exists = await this.prisma.user.findUnique({ where: { email: norm } });
    if (exists) {
      throw new ConflictError('An account with this email already exists', 'EMAIL_EXISTS');
    }

    const created = await this.prisma.user.create({
      data: {
        email: norm,
        role: input.role || 'user',
        activeMode: 'job_seeker',
        credential: { create: { passwordHash: input.passwordHash } },
        profile: {
          create: {
            fullName: input.fullName.trim(),
            headline: 'Exploring verified opportunities across India',
            highestQualification: 'graduate',
            yearsOfExperience: 0,
            state: 'Maharashtra',
            district: 'Pune',
            city: 'Pune',
            preferredLocations: ['Maharashtra'],
            preferredSectors: ['Software & Digital Systems'],
            languages: ['English', 'Hindi'],
          },
        },
        settings: { create: {} },
        notifications: {
          create: {
            title: 'Welcome to PathPilot',
            body: 'Complete your mode selection and baseline profile to unlock eligibility checks.',
            category: 'system',
            actionRoute: '/onboarding',
          },
        },
      },
      include: this.userInclude,
    });
    return this.mapUserRecord(created);
  }

  async updatePasswordHash(userId: string, passwordHash: string): Promise<void> {
    await this.prisma.userCredential.update({
      where: { userId },
      data: { passwordHash },
    });
  }

  async updateProfile(userId: string, patch: ProfileUpdatePatch): Promise<UserProfileDTO> {
    const existing = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });
    if (!existing || !existing.profile) throw new NotFoundError('User profile not found');

    const profileId = existing.profile.id;

    await this.prisma.$transaction(async (tx) => {
      if (patch.mode !== undefined || patch.onboardingCompleted !== undefined) {
        await tx.user.update({
          where: { id: userId },
          data: {
            ...(patch.mode ? { activeMode: patch.mode } : {}),
            ...(patch.onboardingCompleted !== undefined
              ? { onboardingCompleted: patch.onboardingCompleted }
              : {}),
          },
        });
      }

      await tx.profile.update({
        where: { id: profileId },
        data: {
          ...(patch.fullName !== undefined ? { fullName: patch.fullName } : {}),
          ...(patch.phone !== undefined ? { phone: patch.phone } : {}),
          ...(patch.headline !== undefined ? { headline: patch.headline } : {}),
          ...(patch.highestQualification !== undefined
            ? { highestQualification: toPrismaQualification(patch.highestQualification) }
            : {}),
          ...(patch.yearsOfExperience !== undefined
            ? { yearsOfExperience: patch.yearsOfExperience }
            : {}),
          ...(patch.careerBreakYears !== undefined
            ? { careerBreakYears: patch.careerBreakYears }
            : {}),
          ...(patch.state !== undefined ? { state: patch.state } : {}),
          ...(patch.district !== undefined ? { district: patch.district } : {}),
          ...(patch.city !== undefined ? { city: patch.city } : {}),
          ...(patch.preferredLocations !== undefined
            ? { preferredLocations: patch.preferredLocations }
            : {}),
          ...(patch.preferredSectors !== undefined
            ? { preferredSectors: patch.preferredSectors }
            : {}),
          ...(patch.languages !== undefined ? { languages: patch.languages } : {}),
          ...(patch.resumeSummary !== undefined ? { resumeSummary: patch.resumeSummary } : {}),
        },
      });

      if (patch.skills !== undefined) {
        await tx.userSkill.deleteMany({ where: { profileId } });
        for (const skillName of patch.skills) {
          const slug = skillName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
          const skill = await tx.skill.upsert({
            where: { name: skillName },
            create: { name: skillName, slug },
            update: {},
          });
          await tx.userSkill.create({ data: { profileId, skillId: skill.id } });
        }
      }

      if (patch.education !== undefined) {
        await tx.education.deleteMany({ where: { profileId } });
        if (patch.education.length) {
          await tx.education.createMany({
            data: patch.education.map((e) => ({
              profileId,
              level: toPrismaQualification(e.level),
              degreeOrCourse: e.degreeOrCourse,
              institution: e.institution,
              fieldOfStudy: e.fieldOfStudy,
              completionYear: e.completionYear,
              scoreOrGrade: e.scoreOrGrade,
            })),
          });
        }
      }

      if (patch.experience !== undefined) {
        await tx.experience.deleteMany({ where: { profileId } });
        if (patch.experience.length) {
          await tx.experience.createMany({
            data: patch.experience.map((e) => ({
              profileId,
              title: e.title,
              organization: e.organization,
              sector: e.sector,
              startYear: e.startYear,
              endYear: e.endYear,
              isCurrent: e.isCurrent,
              summary: e.summary,
            })),
          });
        }
      }

      if (patch.certifications !== undefined) {
        await tx.certification.deleteMany({ where: { profileId } });
        if (patch.certifications.length) {
          await tx.certification.createMany({
            data: patch.certifications.map((c) => ({
              profileId,
              name: c.name,
              issuer: c.issuer,
              credentialYear: c.credentialYear,
              status: c.status,
            })),
          });
        }
      }
    });

    const refreshed = await this.findUserById(userId);
    if (!refreshed) throw new NotFoundError('User not found');
    return refreshed.profile;
  }

  async saveRefreshToken(token: Omit<StoredRefreshToken, 'id'>): Promise<StoredRefreshToken> {
    return this.prisma.refreshToken.create({
      data: {
        userId: token.userId,
        tokenHash: token.tokenHash,
        familyId: token.familyId,
        expiresAt: token.expiresAt,
        revokedAt: token.revokedAt,
        replacedBy: token.replacedBy,
        userAgent: token.userAgent,
        ipAddress: token.ipAddress,
      },
    }) as Promise<StoredRefreshToken>;
  }

  async findRefreshTokenByHash(tokenHash: string): Promise<StoredRefreshToken | null> {
    return this.prisma.refreshToken.findUnique({ where: { tokenHash } }) as Promise<StoredRefreshToken | null>;
  }

  async revokeRefreshToken(tokenId: string, replacedBy?: string): Promise<void> {
    await this.prisma.refreshToken.update({
      where: { id: tokenId },
      data: { revokedAt: new Date(), ...(replacedBy ? { replacedBy } : {}) },
    });
  }

  async revokeRefreshTokenFamily(familyId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { familyId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async revokeAllUserRefreshTokens(userId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async savePasswordResetToken(token: Omit<StoredPasswordResetToken, 'id'>): Promise<void> {
    await this.prisma.passwordResetToken.create({
      data: {
        userId: token.userId,
        tokenHash: token.tokenHash,
        expiresAt: token.expiresAt,
      },
    });
  }

  async consumePasswordResetToken(tokenHash: string): Promise<StoredPasswordResetToken | null> {
    const found = await this.prisma.passwordResetToken.findUnique({ where: { tokenHash } });
    if (!found || found.usedAt || found.expiresAt.getTime() < Date.now()) {
      return null;
    }
    await this.prisma.passwordResetToken.update({
      where: { id: found.id },
      data: { usedAt: new Date() },
    });
    return found;
  }

  async recordConsent(
    userId: string,
    consentType: string,
    granted: boolean,
    ipAddress?: string,
  ): Promise<void> {
    await this.prisma.consentRecord.create({
      data: { userId, consentType, granted, ipAddress },
    });
  }

  async saveResumeRecord(
    input: Omit<StoredResumeFile, 'id' | 'uploadedAt'>,
  ): Promise<StoredResumeFile> {
    const rec = await this.prisma.resumeFile.create({
      data: {
        userId: input.userId,
        originalName: input.originalName,
        storageKey: input.storageKey,
        mimeType: input.mimeType,
        sizeBytes: input.sizeBytes,
        sha256: input.sha256,
      },
    });
    return { ...rec, uploadedAt: rec.uploadedAt.toISOString().slice(0, 10) };
  }

  async getResumeRecordByUser(userId: string): Promise<StoredResumeFile | null> {
    const rec = await this.prisma.resumeFile.findFirst({
      where: { userId },
      orderBy: { uploadedAt: 'desc' },
    });
    return rec ? { ...rec, uploadedAt: rec.uploadedAt.toISOString().slice(0, 10) } : null;
  }

  async deleteResumeByUser(userId: string): Promise<StoredResumeFile | null> {
    const latest = await this.getResumeRecordByUser(userId);
    if (!latest) return null;
    await this.prisma.resumeFile.delete({ where: { id: latest.id } });
    return latest;
  }

  private mapOpportunity(row: {
    id: string;
    title: string;
    organizationName: string;
    organizationType: string | null;
    employerSize: string | null;
    category: OpportunityCategory;
    sectorName: string;
    subSectorName: string | null;
    jobRoleTitle: string | null;
    workMode: WorkMode;
    compensationLabel: string;
    minCompensationMonthlyINR: number;
    maxCompensationMonthlyINR: number;
    deadline: Date;
    publishedAt: Date;
    lastVerifiedAt: Date | null;
    sourceUrl: string | null;
    externalApplyUrl: string | null;
    summary: string;
    responsibilities: string[];
    preferredSkills: string[];
    targetModes: UserMode[];
    sourceName: string;
    sourceType: 'demo_public_portal' | 'demo_employer' | 'demo_skill_council' | 'demo_civic_board';
    verificationStatus: VerificationStatus;
    isDemoData: boolean;
    status: OpportunityStatus;
    locations: Array<{ state: string; district: string; city: string; isPrimary: boolean }>;
    requiredSkills: Array<{ skill: { name: string } }>;
    eligibility: {
      minQualification: PrismaQual;
      minExperienceYears: number;
      maxExperienceYears: number | null;
      allowedStates: string[];
      ageRange: string | null;
      mandatoryCriteria: string[];
    } | null;
  }): OpportunityDTO {
    const primaryLoc = row.locations.find((l) => l.isPrimary) || row.locations[0];
    return {
      id: row.id,
      title: row.title,
      organization: row.organizationName,
      organizationType: row.organizationType || undefined,
      employerSize: row.employerSize || undefined,
      category: row.category,
      sector: row.sectorName,
      subSectorName: row.subSectorName || undefined,
      jobRoleTitle: row.jobRoleTitle || undefined,
      state: primaryLoc?.state || 'All India',
      district: primaryLoc?.district || 'All Districts',
      city: primaryLoc?.city || 'Pan-India',
      workMode: row.workMode,
      compensationLabel: row.compensationLabel,
      minCompensationMonthlyINR: row.minCompensationMonthlyINR,
      maxCompensationMonthlyINR: row.maxCompensationMonthlyINR,
      deadline: row.deadline.toISOString().slice(0, 10),
      publishedAt: row.publishedAt.toISOString().slice(0, 10),
      lastVerifiedAt: row.lastVerifiedAt?.toISOString().slice(0, 10),
      sourceUrl: row.sourceUrl || undefined,
      externalApplyUrl: row.externalApplyUrl || undefined,
      summary: row.summary,
      responsibilities: row.responsibilities,
      requiredSkills: row.requiredSkills.map((s) => s.skill.name),
      preferredSkills: row.preferredSkills,
      targetModes: row.targetModes,
      eligibility: {
        minQualification: toDomainQualification(row.eligibility?.minQualification || 'graduate'),
        minExperienceYears: row.eligibility?.minExperienceYears ?? 0,
        maxExperienceYears: row.eligibility?.maxExperienceYears ?? undefined,
        allowedStates: row.eligibility?.allowedStates || [],
        ageRange: row.eligibility?.ageRange || undefined,
        mandatoryCriteria: row.eligibility?.mandatoryCriteria || [],
      },
      sourceName: row.sourceName,
      sourceType: row.sourceType,
      verificationStatus: row.verificationStatus,
      isDemoData: row.isDemoData,
      status: row.status,
    };
  }

  async listOpportunities(params?: OpportunityQueryParams): Promise<OpportunityDTO[]> {
    const rows = await this.prisma.opportunity.findMany({
      where: params?.includeArchived ? undefined : { status: 'active' },
      include: {
        locations: true,
        eligibility: true,
        requiredSkills: { include: { skill: true } },
      },
    });
    let list = rows.map((r) => this.mapOpportunity(r));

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
      if (params.sector) list = list.filter((o) => o.sector === params.sector);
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
      if (params.state) list = list.filter((o) => o.state === params.state);
      if (params.district) list = list.filter((o) => o.district === params.district);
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
        const sk = params.skill.toLowerCase();
        list = list.filter(
          (o) =>
            o.requiredSkills.some((s) => s.toLowerCase().includes(sk)) ||
            o.preferredSkills.some((s) => s.toLowerCase().includes(sk)),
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
        list.sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());
      } else if (params.sortBy === 'compensation_desc') {
        list.sort((a, b) => b.maxCompensationMonthlyINR - a.maxCompensationMonthlyINR);
      } else if (params.sortBy === 'newest') {
        list.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
      }
    }
    return list;
  }

  async getOpportunityById(id: string): Promise<OpportunityDTO | null> {
    const row = await this.prisma.opportunity.findUnique({
      where: { id },
      include: {
        locations: true,
        eligibility: true,
        requiredSkills: { include: { skill: true } },
      },
    });
    return row ? this.mapOpportunity(row) : null;
  }

  async createOpportunity(
    actorEmail: string,
    input: CreateOpportunityInput,
  ): Promise<OpportunityDTO> {
    const contentHash = computeOpportunityContentHash({
      title: input.title,
      organizationName: input.organization,
      category: input.category,
      deadline: input.deadline,
    });
    const dup = await this.prisma.opportunity.findUnique({ where: { contentHash } });
    if (dup) throw new ConflictError('Duplicate opportunity detected');

    const created = await this.prisma.opportunity.create({
      data: {
        title: input.title.trim(),
        organizationName: input.organization.trim(),
        category: input.category,
        sectorName: input.sector,
        workMode: input.workMode,
        compensationLabel: input.compensationLabel,
        minCompensationMonthlyINR: 25000,
        maxCompensationMonthlyINR: 45000,
        deadline: new Date(input.deadline),
        sourceName: input.sourceName,
        sourceUrl: input.sourceUrl,
        summary: input.summary,
        responsibilities: ['Added via PathPilot Admin Console'],
        targetModes: ['job_seeker', 'student'],
        verificationStatus: 'pending_review',
        isDemoData: true,
        status: 'active',
        contentHash,
        locations: {
          create: {
            state: input.state,
            district: input.district,
            city: input.city,
            isPrimary: true,
          },
        },
        eligibility: {
          create: {
            minQualification: 'graduate',
            minExperienceYears: 0,
            mandatoryCriteria: ['Created via administrative interface'],
          },
        },
        verificationRecords: {
          create: {
            submittedBy: actorEmail,
            status: 'pending_review',
          },
        },
      },
      include: {
        locations: true,
        eligibility: true,
        requiredSkills: { include: { skill: true } },
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorEmail,
        action: 'Created opportunity listing',
        targetType: 'opportunity',
        targetLabel: created.title,
        outcome: 'success',
      },
    });

    return this.mapOpportunity(created);
  }

  async toggleOpportunityStatus(
    actorEmail: string,
    opportunityId: string,
  ): Promise<OpportunityDTO | null> {
    const existing = await this.prisma.opportunity.findUnique({ where: { id: opportunityId } });
    if (!existing) return null;
    const nextStatus = existing.status === 'active' ? 'archived' : 'active';
    const updated = await this.prisma.opportunity.update({
      where: { id: opportunityId },
      data: { status: nextStatus },
      include: {
        locations: true,
        eligibility: true,
        requiredSkills: { include: { skill: true } },
      },
    });
    await this.prisma.auditLog.create({
      data: {
        actorEmail,
        action: `Changed listing status to ${nextStatus}`,
        targetType: 'opportunity',
        targetLabel: updated.title,
        outcome: 'success',
      },
    });
    return this.mapOpportunity(updated);
  }

  async listApplications(userId: string): Promise<StoredApplication[]> {
    const rows = await this.prisma.application.findMany({
      where: { userId },
      include: { opportunity: true, notes: { orderBy: { updatedAt: 'desc' }, take: 1 } },
      orderBy: { updatedAt: 'desc' },
    });
    return rows.map((r) => ({
      id: r.id,
      userId: r.userId,
      opportunityId: r.opportunityId,
      opportunityTitle: r.opportunity.title,
      organization: r.opportunity.organizationName,
      categoryLabel: CATEGORY_LABELS[r.opportunity.category],
      deadline: r.opportunity.deadline.toISOString().slice(0, 10),
      status: r.status,
      notes: r.notes[0]?.content || '',
      reminderDate: r.reminderDate?.toISOString().slice(0, 10),
      reminderText: r.reminderText || undefined,
      updatedAt: r.updatedAt.toISOString().slice(0, 10),
      appliedAt: r.appliedAt?.toISOString().slice(0, 10),
    }));
  }

  async getApplicationById(userId: string, appId: string): Promise<StoredApplication | null> {
    const apps = await this.listApplications(userId);
    return apps.find((a) => a.id === appId) || null;
  }

  async toggleSaveOpportunity(
    userId: string,
    opportunityId: string,
  ): Promise<{ saved: boolean; items: StoredApplication[] }> {
    const opp = await this.prisma.opportunity.findUnique({ where: { id: opportunityId } });
    if (!opp) throw new NotFoundError('Opportunity not found');

    const existing = await this.prisma.application.findUnique({
      where: { userId_opportunityId: { userId, opportunityId } },
    });
    if (existing && existing.status === 'saved') {
      await this.prisma.application.delete({ where: { id: existing.id } });
      return { saved: false, items: await this.listApplications(userId) };
    }
    if (!existing) {
      await this.prisma.application.create({
        data: { userId, opportunityId, status: 'saved' },
      });
    }
    return { saved: true, items: await this.listApplications(userId) };
  }

  async markAppliedOrCreate(userId: string, opportunityId: string): Promise<StoredApplication[]> {
    const opp = await this.prisma.opportunity.findUnique({ where: { id: opportunityId } });
    if (!opp) throw new NotFoundError('Opportunity not found');

    await this.prisma.application.upsert({
      where: { userId_opportunityId: { userId, opportunityId } },
      create: {
        userId,
        opportunityId,
        status: 'applied',
        appliedAt: new Date(),
      },
      update: {
        status: 'applied',
        appliedAt: new Date(),
      },
    });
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
    const existing = await this.prisma.application.findFirst({
      where: { id: appId, userId },
    });
    if (!existing) return null;

    await this.prisma.$transaction(async (tx) => {
      await tx.application.update({
        where: { id: appId },
        data: {
          status: patch.status,
          reminderDate: patch.reminderDate ? new Date(patch.reminderDate) : null,
          reminderText: patch.reminderText || null,
          ...(patch.status === 'applied' && !existing.appliedAt ? { appliedAt: new Date() } : {}),
        },
      });
      await tx.applicationNote.deleteMany({ where: { applicationId: appId } });
      if (patch.notes.trim()) {
        await tx.applicationNote.create({
          data: { applicationId: appId, content: patch.notes },
        });
      }
    });

    return this.listApplications(userId);
  }

  async removeApplication(userId: string, appId: string): Promise<boolean> {
    const res = await this.prisma.application.deleteMany({ where: { id: appId, userId } });
    return res.count > 0;
  }

  async createReport(input: {
    opportunityId: string;
    reason: string;
    details: string;
    reportedById?: string;
    reportedByEmail: string;
  }): Promise<void> {
    const opp = await this.prisma.opportunity.findUnique({ where: { id: input.opportunityId } });
    if (!opp) throw new NotFoundError('Opportunity not found');
    await this.prisma.reportedListing.create({
      data: {
        opportunityId: input.opportunityId,
        reason: input.reason,
        details: input.details,
        reportedById: input.reportedById,
        reportedByEmail: input.reportedByEmail,
      },
    });
  }

  async listCareerPathways() {
    const rows = await this.prisma.careerPathway.findMany();
    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      sector: r.sector,
      description: r.description,
      targetModes: r.targetModes,
      entryQualification: toDomainQualification(r.entryQualification),
      typicalSalaryRangeINR: r.typicalSalaryRangeINR,
      demandOutlook: r.demandOutlook as 'High Growth' | 'Steady Demand' | 'Emerging',
      coreSkills: r.coreSkills,
      stages: r.stagesJson as Array<{ stage: string; duration: string; focus: string }>,
      nextSteps: r.nextSteps,
      isDemoData: r.isDemoData,
    }));
  }

  async listSchemes() {
    const rows = await this.prisma.governmentScheme.findMany();
    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      kind: r.kind,
      ministryOrBody: r.ministryOrBody,
      level: r.level,
      stateCoverage: r.stateCoverage,
      targetModes: r.targetModes,
      minQualification: toDomainQualification(r.minQualification),
      eligibilitySummary: r.eligibilitySummary,
      benefitsSummary: r.benefitsSummary,
      requiredDocuments: r.requiredDocuments,
      applicationProcedure: r.applicationProcedure,
      deadline: r.deadline.toISOString().slice(0, 10),
      sourcePortalLabel: r.sourcePortalLabel,
      officialSourceUrl: r.officialSourceUrl || undefined,
      verificationStatus: (r.verificationStatus === 'source_linked' ? 'source_linked' : 'demo_sample') as
        | 'demo_sample'
        | 'source_linked',
      isDemoData: r.isDemoData,
    }));
  }

  async listScholarships() {
    const all = await this.listSchemes();
    return all.filter((s) => s.kind === 'scholarship');
  }

  async listCourses() {
    const rows = await this.prisma.learningResource.findMany();
    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      provider: r.provider,
      skillCategory: r.skillCategory,
      sector: r.sector,
      level: r.level as 'Foundation' | 'Intermediate' | 'Advanced',
      durationLabel: r.durationLabel,
      format: r.format as 'Self-paced' | 'Cohort' | 'Practical Workshop',
      costType: r.costType as 'Free / Public' | 'Subsidized' | 'Paid',
      skillsCovered: r.skillsCovered,
      certificateIncluded: r.certificateIncluded,
      hostingType: r.hostingType,
      externalUrl: r.externalUrl || undefined,
      targetModes: r.targetModes,
      isDemoData: r.isDemoData,
    }));
  }

  async getEnrolledCourseIds(userId: string): Promise<string[]> {
    const rows = await this.prisma.learningEnrollment.findMany({ where: { userId } });
    return rows.map((r) => r.resourceId);
  }

  async toggleCourseEnrollment(userId: string, courseId: string): Promise<string[]> {
    const course = await this.prisma.learningResource.findUnique({ where: { id: courseId } });
    if (!course) throw new NotFoundError('Learning resource not found');
    const existing = await this.prisma.learningEnrollment.findUnique({
      where: { userId_resourceId: { userId, resourceId: courseId } },
    });
    if (existing) {
      await this.prisma.learningEnrollment.delete({ where: { id: existing.id } });
    } else {
      await this.prisma.learningEnrollment.create({ data: { userId, resourceId: courseId } });
    }
    return this.getEnrolledCourseIds(userId);
  }

  async listNotifications(userId: string): Promise<StoredNotification[]> {
    const rows = await this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((n) => ({
      id: n.id,
      userId: n.userId,
      title: n.title,
      body: n.body,
      category: n.category,
      createdAt: n.createdAt.toISOString(),
      read: n.read,
      actionRoute: n.actionRoute || undefined,
    }));
  }

  async markAllNotificationsRead(userId: string): Promise<StoredNotification[]> {
    await this.prisma.notification.updateMany({ where: { userId, read: false }, data: { read: true } });
    return this.listNotifications(userId);
  }

  async getSettings(userId: string): Promise<UserSettingsDTO> {
    const user = await this.findUserById(userId);
    if (!user) throw new NotFoundError('User not found');
    return user.settings;
  }

  async updateSettings(userId: string, settings: UserSettingsDTO): Promise<UserSettingsDTO> {
    await this.prisma.userSettings.upsert({
      where: { userId },
      create: {
        userId,
        largeText: settings.accessibility.largeText,
        highContrast: settings.accessibility.highContrast,
        reducedMotion: settings.accessibility.reducedMotion,
        preferredLanguage: settings.accessibility.preferredLanguage,
        profileDiscoverable: settings.privacy.profileDiscoverable,
        showSavedActivity: settings.privacy.showSavedActivityInInsights,
        allowModeRecommendations: settings.privacy.allowModeBasedRecommendations,
        deadlineReminders: settings.notifications.deadlineReminders,
        eligibilityAlerts: settings.notifications.eligibilityAlerts,
        schemeUpdates: settings.notifications.schemeUpdates,
        weeklyDigest: settings.notifications.weeklyDigest,
      },
      update: {
        largeText: settings.accessibility.largeText,
        highContrast: settings.accessibility.highContrast,
        reducedMotion: settings.accessibility.reducedMotion,
        preferredLanguage: settings.accessibility.preferredLanguage,
        profileDiscoverable: settings.privacy.profileDiscoverable,
        showSavedActivity: settings.privacy.showSavedActivityInInsights,
        allowModeRecommendations: settings.privacy.allowModeBasedRecommendations,
        deadlineReminders: settings.notifications.deadlineReminders,
        eligibilityAlerts: settings.notifications.eligibilityAlerts,
        schemeUpdates: settings.notifications.schemeUpdates,
        weeklyDigest: settings.notifications.weeklyDigest,
      },
    });
    return settings;
  }

  async listStatesAndDistricts(): Promise<Record<string, string[]>> {
    const states = await this.prisma.indianState.findMany({
      include: { districts: true },
      orderBy: { name: 'asc' },
    });
    return Object.fromEntries(states.map((s) => [s.name, s.districts.map((d) => d.name)]));
  }

  async listSectors(): Promise<string[]> {
    const rows = await this.prisma.sector.findMany({
      where: { displayOrder: { gt: 0 } },
      orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
    });
    return rows.map((r) => r.name);
  }

  async listSkills(): Promise<string[]> {
    const rows = await this.prisma.skill.findMany({ orderBy: { name: 'asc' } });
    return rows.map((r) => r.name);
  }

  private mapJobRoleRow(row: {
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
    experienceMaxYears: number | null;
    careerProgression: string[];
    relatedRoleSlugs: string[];
    employmentTypes: string[];
    workEnvironments: string[];
    searchKeywords: string[];
    learningTopics: string[];
    recommendedModes: UserMode[];
    isDemoData: boolean;
  }): JobRoleDefinition {
    return {
      id: row.id,
      standardTitle: row.standardTitle,
      slug: row.slug,
      alternativeTitles: row.alternativeTitles,
      sectorName: row.sectorName,
      subSectorName: row.subSectorName,
      jobFamily: row.jobFamily,
      description: row.description,
      responsibilities: row.responsibilities,
      technicalSkills: row.technicalSkills,
      softSkills: row.softSkills,
      educationalQualifications: row.educationalQualifications,
      degreeDiplomaPathways: row.degreeDiplomaPathways,
      certificationsLicences: row.certificationsLicences,
      entryRequirements: row.entryRequirements,
      experienceLevel: row.experienceLevel as JobRoleDefinition['experienceLevel'],
      experienceMinYears: row.experienceMinYears,
      experienceMaxYears: row.experienceMaxYears ?? undefined,
      careerProgression: row.careerProgression,
      relatedRoleSlugs: row.relatedRoleSlugs,
      employmentTypes: row.employmentTypes,
      workEnvironments: row.workEnvironments,
      searchKeywords: row.searchKeywords,
      learningTopics: row.learningTopics,
      recommendedModes: row.recommendedModes,
      isDemoData: row.isDemoData as true,
    };
  }

  async listIndustries(): Promise<IndustryOverviewDTO[]> {
    const sectors = await this.prisma.sector.findMany({
      where: { displayOrder: { gt: 0 } },
      include: {
        subSectors: { orderBy: { name: 'asc' } },
        _count: { select: { jobRoles: true } },
      },
      orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
    });
    return sectors.map((s) => ({
      name: s.name,
      slug: s.slug,
      displayOrder: s.displayOrder,
      description: s.description || '',
      subSectors: s.subSectors.map((sub) => sub.name),
      roleCount: s._count.jobRoles,
    }));
  }

  async listJobRoles(params?: JobRoleQueryParams): Promise<JobRoleDefinition[]> {
    const rows = await this.prisma.jobRole.findMany({
      orderBy: [{ sectorName: 'asc' }, { standardTitle: 'asc' }],
    });
    let list = rows.map((r) => this.mapJobRoleRow(r));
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
        (r) =>
          r.sectorName === params.industry ||
          r.sectorName.toLowerCase().includes(params.industry!.toLowerCase()),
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
    const row = await this.prisma.jobRole.findFirst({
      where: {
        OR: [{ slug: slugOrId }, { id: slugOrId }],
      },
    });
    return row ? this.mapJobRoleRow(row) : null;
  }

  async listEmployers(params?: EmployerQueryParams): Promise<StoredOrganization[]> {
    const [orgs, activeOpps] = await Promise.all([
      this.prisma.organization.findMany({ orderBy: { name: 'asc' } }),
      this.prisma.opportunity.findMany({
        where: { status: 'active' },
        select: { organizationName: true },
      }),
    ]);

    let list: StoredOrganization[] = orgs.map((o) => ({
      id: o.id,
      name: o.name,
      slug: o.slug || undefined,
      sector: o.sectorName,
      state: o.state,
      headquartersCity: o.headquartersCity || undefined,
      orgType: o.orgType,
      companySize: o.companySize,
      description: o.description || undefined,
      websiteUrl: o.websiteUrl || undefined,
      verificationTier: o.verificationTier as 'verified_partner' | 'standard_review' | 'pending',
      activeListingsCount: activeOpps.filter((opp) => opp.organizationName === o.name).length,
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
    if (params.industry) list = list.filter((o) => o.sector === params.industry);
    if (params.orgType) {
      const ot = params.orgType.toLowerCase();
      list = list.filter((o) => o.orgType.toLowerCase().includes(ot));
    }
    if (params.companySize) {
      const cs = params.companySize.toLowerCase();
      list = list.filter((o) => (o.companySize || '').toLowerCase().includes(cs));
    }
    if (params.state) list = list.filter((o) => o.state === params.state);
    if (params.verificationTier) list = list.filter((o) => o.verificationTier === params.verificationTier);
    return list;
  }

  async getEmployerById(
    id: string,
  ): Promise<{ employer: StoredOrganization; opportunities: OpportunityDTO[] } | null> {
    const org = await this.prisma.organization.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
    });
    if (!org) return null;

    const opportunities = await this.listOpportunities({ employerName: org.name });
    return {
      employer: {
        id: org.id,
        name: org.name,
        slug: org.slug || undefined,
        sector: org.sectorName,
        state: org.state,
        headquartersCity: org.headquartersCity || undefined,
        orgType: org.orgType,
        companySize: org.companySize,
        description: org.description || undefined,
        websiteUrl: org.websiteUrl || undefined,
        verificationTier: org.verificationTier as 'verified_partner' | 'standard_review' | 'pending',
        activeListingsCount: opportunities.length,
      },
      opportunities,
    };
  }

  async getAdminSnapshot() {
    const [opportunities, organizations, sources, queue, reports, users, logs] =
      await Promise.all([
        this.listOpportunities({ includeArchived: true }),
        this.prisma.organization.findMany(),
        this.prisma.dataSource.findMany(),
        this.prisma.verificationRecord.findMany({ include: { opportunity: true } }),
        this.prisma.reportedListing.findMany({ include: { opportunity: true } }),
        this.prisma.user.findMany({ include: { profile: true } }),
        this.prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 50 }),
      ]);

    return {
      opportunities,
      organizations: organizations.map((o) => ({
        id: o.id,
        name: o.name,
        slug: o.slug || undefined,
        sector: o.sectorName,
        state: o.state,
        headquartersCity: o.headquartersCity || undefined,
        orgType: o.orgType,
        companySize: o.companySize,
        description: o.description || undefined,
        websiteUrl: o.websiteUrl || undefined,
        verificationTier: o.verificationTier as 'verified_partner' | 'standard_review' | 'pending',
        activeListingsCount: opportunities.filter(
          (opp) => opp.organization === o.name && opp.status === 'active',
        ).length,
      })),
      sources: sources.map((s) => ({
        id: s.id,
        name: s.name,
        domain: s.domain,
        feedType: s.feedType,
        cadence: s.cadence,
        lastCheckedAt: s.lastCheckedAt.toISOString(),
        trustScore: s.trustScore,
        status: s.status as 'active' | 'paused',
      })),
      verificationQueue: queue.map((q) => ({
        id: q.id,
        opportunityId: q.opportunityId,
        title: q.opportunity.title,
        organization: q.opportunity.organizationName,
        category: q.opportunity.category,
        submittedBy: q.submittedBy,
        submittedAt: q.submittedAt.toISOString().slice(0, 10),
        sourceName: q.opportunity.sourceName,
        status: q.status,
        reviewerNote: q.reviewerNote || undefined,
      })),
      reportedListings: reports.map((r) => ({
        id: r.id,
        opportunityId: r.opportunityId,
        opportunityTitle: r.opportunity.title,
        reason: r.reason,
        reportedBy: r.reportedByEmail,
        reportedAt: r.reportedAt.toISOString().slice(0, 10),
        details: r.details,
        resolutionStatus: r.resolutionStatus,
      })),
      users: users.map((u) => ({
        id: u.id,
        fullName: u.profile?.fullName || u.email,
        email: u.email,
        mode: USER_MODE_LABELS[u.activeMode],
        role: u.role,
        state: u.profile?.state || 'India',
        status: u.status,
        joinedAt: u.createdAt.toISOString().slice(0, 10),
      })),
      auditLogs: logs.map((l) => ({
        id: l.id,
        actor: l.actorEmail,
        action: l.action,
        targetType: l.targetType as 'opportunity' | 'organization' | 'source' | 'user' | 'report',
        targetLabel: l.targetLabel,
        timestamp: l.createdAt.toISOString(),
        outcome: l.outcome as 'success' | 'rejected',
      })),
    };
  }

  async updateVerificationStatus(
    actorEmail: string,
    queueId: string,
    status: VerificationStatus,
  ): Promise<void> {
    const item = await this.prisma.verificationRecord.findUnique({
      where: { id: queueId },
      include: { opportunity: true },
    });
    if (!item) throw new NotFoundError('Verification item not found');
    await this.prisma.$transaction([
      this.prisma.verificationRecord.update({
        where: { id: queueId },
        data: { status, reviewedAt: new Date() },
      }),
      this.prisma.opportunity.update({
        where: { id: item.opportunityId },
        data: { verificationStatus: status, lastVerifiedAt: new Date() },
      }),
      this.prisma.auditLog.create({
        data: {
          actorEmail,
          action: `Updated verification status to ${status}`,
          targetType: 'opportunity',
          targetLabel: item.opportunity.title,
          outcome: 'success',
        },
      }),
    ]);
  }

  async resolveReport(
    actorEmail: string,
    reportId: string,
    resolution: 'resolved_removed' | 'dismissed',
  ): Promise<void> {
    const report = await this.prisma.reportedListing.findUnique({
      where: { id: reportId },
      include: { opportunity: true },
    });
    if (!report) throw new NotFoundError('Report not found');

    await this.prisma.$transaction(async (tx) => {
      await tx.reportedListing.update({
        where: { id: reportId },
        data: { resolutionStatus: resolution, resolvedAt: new Date() },
      });
      if (resolution === 'resolved_removed') {
        await tx.opportunity.update({
          where: { id: report.opportunityId },
          data: { status: 'archived' },
        });
      }
      await tx.auditLog.create({
        data: {
          actorEmail,
          action: `Marked report as ${resolution}`,
          targetType: 'report',
          targetLabel: report.opportunity.title,
          outcome: 'success',
        },
      });
    });
  }

  async toggleSourceStatus(actorEmail: string, sourceId: string): Promise<void> {
    const src = await this.prisma.dataSource.findUnique({ where: { id: sourceId } });
    if (!src) throw new NotFoundError('Source not found');
    const nextStatus = src.status === 'active' ? 'paused' : 'active';
    await this.prisma.$transaction([
      this.prisma.dataSource.update({ where: { id: sourceId }, data: { status: nextStatus } }),
      this.prisma.auditLog.create({
        data: {
          actorEmail,
          action: `Set source status to ${nextStatus}`,
          targetType: 'source',
          targetLabel: src.name,
          outcome: 'success',
        },
      }),
    ]);
  }

  async toggleUserStatus(actorEmail: string, targetUserId: string): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { id: targetUserId } });
    if (!user) throw new NotFoundError('User not found');
    const nextStatus = user.status === 'active' ? 'suspended' : 'active';
    await this.prisma.$transaction([
      this.prisma.user.update({ where: { id: targetUserId }, data: { status: nextStatus } }),
      this.prisma.auditLog.create({
        data: {
          actorEmail,
          action: `Updated user account status to ${nextStatus}`,
          targetType: 'user',
          targetLabel: user.email,
          outcome: 'success',
        },
      }),
    ]);
  }
}
