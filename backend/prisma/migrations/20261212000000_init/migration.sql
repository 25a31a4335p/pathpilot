-- PathPilot Initial Normalized PostgreSQL Migration
-- Generated to match prisma/schema.prisma

CREATE TYPE "UserMode" AS ENUM ('student', 'job_seeker', 'employee', 'freelancer', 'skilled_worker', 'citizen', 'entrepreneur', 'career_returner');
CREATE TYPE "AccountRole" AS ENUM ('user', 'admin');
CREATE TYPE "AccountStatus" AS ENUM ('active', 'suspended');
CREATE TYPE "QualificationLevel" AS ENUM ('10th_pass', '12th_pass', 'iti_diploma', 'graduate', 'postgraduate', 'doctorate', 'vocational_certified');
CREATE TYPE "OpportunityCategory" AS ENUM ('full_time', 'part_time', 'internship', 'apprenticeship', 'govt_recruitment', 'psu', 'freelance', 'gig', 'contract', 'remote', 'graduate_trainee', 'returnship');
CREATE TYPE "WorkMode" AS ENUM ('onsite', 'hybrid', 'remote', 'field');
CREATE TYPE "VerificationStatus" AS ENUM ('demo_sample', 'source_linked', 'pending_review', 'flagged');
CREATE TYPE "SourceType" AS ENUM ('demo_public_portal', 'demo_employer', 'demo_skill_council', 'demo_civic_board');
CREATE TYPE "OpportunityStatus" AS ENUM ('active', 'archived', 'draft');
CREATE TYPE "ApplicationStatus" AS ENUM ('saved', 'preparing', 'applied', 'shortlisted', 'interview_scheduled', 'offer_received', 'closed');
CREATE TYPE "CertificationStatus" AS ENUM ('completed', 'in_progress', 'planned');
CREATE TYPE "SchemeKind" AS ENUM ('govt_scheme', 'scholarship', 'skill_program', 'training_initiative', 'entrepreneurship_support');
CREATE TYPE "SchemeLevel" AS ENUM ('Central', 'State');
CREATE TYPE "NotificationCategory" AS ENUM ('deadline', 'eligibility', 'scheme', 'system', 'application');
CREATE TYPE "ReportResolutionStatus" AS ENUM ('open', 'resolved_removed', 'dismissed');

CREATE TABLE "User" (
  "id" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "role" "AccountRole" NOT NULL DEFAULT 'user',
  "status" "AccountStatus" NOT NULL DEFAULT 'active',
  "activeMode" "UserMode" NOT NULL DEFAULT 'job_seeker',
  "onboardingCompleted" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE INDEX "User_role_status_idx" ON "User"("role", "status");
CREATE INDEX "User_activeMode_idx" ON "User"("activeMode");

CREATE TABLE "UserCredential" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "passwordHash" TEXT NOT NULL,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "UserCredential_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "UserCredential_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "UserCredential_userId_key" ON "UserCredential"("userId");

CREATE TABLE "RefreshToken" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "tokenHash" TEXT NOT NULL,
  "familyId" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "revokedAt" TIMESTAMP(3),
  "replacedBy" TEXT,
  "userAgent" TEXT,
  "ipAddress" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "RefreshToken_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "RefreshToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "RefreshToken_tokenHash_key" ON "RefreshToken"("tokenHash");
CREATE INDEX "RefreshToken_userId_familyId_idx" ON "RefreshToken"("userId", "familyId");
CREATE INDEX "RefreshToken_expiresAt_idx" ON "RefreshToken"("expiresAt");

CREATE TABLE "PasswordResetToken" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "tokenHash" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "usedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "PasswordResetToken_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "PasswordResetToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "PasswordResetToken_tokenHash_key" ON "PasswordResetToken"("tokenHash");
CREATE INDEX "PasswordResetToken_userId_expiresAt_idx" ON "PasswordResetToken"("userId", "expiresAt");

CREATE TABLE "Role" ("id" TEXT NOT NULL, "name" TEXT NOT NULL, "description" TEXT, CONSTRAINT "Role_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "Role_name_key" ON "Role"("name");

CREATE TABLE "Permission" ("id" TEXT NOT NULL, "code" TEXT NOT NULL, "description" TEXT, CONSTRAINT "Permission_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "Permission_code_key" ON "Permission"("code");

CREATE TABLE "RolePermission" (
  "roleId" TEXT NOT NULL,
  "permissionId" TEXT NOT NULL,
  CONSTRAINT "RolePermission_pkey" PRIMARY KEY ("roleId", "permissionId"),
  CONSTRAINT "RolePermission_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "Role"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "RolePermission_permissionId_fkey" FOREIGN KEY ("permissionId") REFERENCES "Permission"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "UserRoleAssignment" (
  "userId" TEXT NOT NULL,
  "roleId" TEXT NOT NULL,
  "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "UserRoleAssignment_pkey" PRIMARY KEY ("userId", "roleId"),
  CONSTRAINT "UserRoleAssignment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "UserRoleAssignment_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "Role"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "IndianState" ("id" TEXT NOT NULL, "name" TEXT NOT NULL, "code" TEXT NOT NULL, "isUt" BOOLEAN NOT NULL DEFAULT false, CONSTRAINT "IndianState_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "IndianState_name_key" ON "IndianState"("name");
CREATE UNIQUE INDEX "IndianState_code_key" ON "IndianState"("code");

CREATE TABLE "District" (
  "id" TEXT NOT NULL,
  "stateId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  CONSTRAINT "District_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "District_stateId_fkey" FOREIGN KEY ("stateId") REFERENCES "IndianState"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "District_stateId_name_key" ON "District"("stateId", "name");
CREATE INDEX "District_name_idx" ON "District"("name");

CREATE TABLE "City" (
  "id" TEXT NOT NULL,
  "districtId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  CONSTRAINT "City_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "City_districtId_fkey" FOREIGN KEY ("districtId") REFERENCES "District"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "City_districtId_name_key" ON "City"("districtId", "name");

CREATE TABLE "Sector" ("id" TEXT NOT NULL, "name" TEXT NOT NULL, "slug" TEXT NOT NULL, "description" TEXT, CONSTRAINT "Sector_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "Sector_name_key" ON "Sector"("name");
CREATE UNIQUE INDEX "Sector_slug_key" ON "Sector"("slug");

CREATE TABLE "Skill" ("id" TEXT NOT NULL, "name" TEXT NOT NULL, "slug" TEXT NOT NULL, "category" TEXT, CONSTRAINT "Skill_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "Skill_name_key" ON "Skill"("name");
CREATE UNIQUE INDEX "Skill_slug_key" ON "Skill"("slug");

CREATE TABLE "Profile" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "fullName" TEXT NOT NULL,
  "phone" TEXT,
  "headline" TEXT NOT NULL,
  "highestQualification" "QualificationLevel" NOT NULL DEFAULT 'graduate',
  "yearsOfExperience" INTEGER NOT NULL DEFAULT 0,
  "careerBreakYears" INTEGER DEFAULT 0,
  "state" TEXT NOT NULL,
  "district" TEXT NOT NULL,
  "city" TEXT NOT NULL,
  "preferredLocations" TEXT[],
  "preferredSectors" TEXT[],
  "languages" TEXT[],
  "resumeSummary" TEXT,
  "activeResumeId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Profile_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Profile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "Profile_userId_key" ON "Profile"("userId");
CREATE INDEX "Profile_state_district_idx" ON "Profile"("state", "district");

CREATE TABLE "UserSkill" (
  "profileId" TEXT NOT NULL,
  "skillId" TEXT NOT NULL,
  "level" TEXT,
  CONSTRAINT "UserSkill_pkey" PRIMARY KEY ("profileId", "skillId"),
  CONSTRAINT "UserSkill_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "UserSkill_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "Skill"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "Education" (
  "id" TEXT NOT NULL,
  "profileId" TEXT NOT NULL,
  "level" "QualificationLevel" NOT NULL,
  "degreeOrCourse" TEXT NOT NULL,
  "institution" TEXT NOT NULL,
  "fieldOfStudy" TEXT NOT NULL,
  "completionYear" TEXT NOT NULL,
  "scoreOrGrade" TEXT,
  CONSTRAINT "Education_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Education_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "Experience" (
  "id" TEXT NOT NULL,
  "profileId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "organization" TEXT NOT NULL,
  "sector" TEXT NOT NULL,
  "startYear" TEXT NOT NULL,
  "endYear" TEXT NOT NULL,
  "isCurrent" BOOLEAN NOT NULL DEFAULT false,
  "summary" TEXT NOT NULL,
  CONSTRAINT "Experience_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Experience_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "Certification" (
  "id" TEXT NOT NULL,
  "profileId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "issuer" TEXT NOT NULL,
  "credentialYear" TEXT NOT NULL,
  "status" "CertificationStatus" NOT NULL DEFAULT 'completed',
  CONSTRAINT "Certification_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Certification_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "ResumeFile" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "originalName" TEXT NOT NULL,
  "storageKey" TEXT NOT NULL,
  "mimeType" TEXT NOT NULL,
  "sizeBytes" INTEGER NOT NULL,
  "sha256" TEXT NOT NULL,
  "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ResumeFile_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "ResumeFile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "ResumeFile_storageKey_key" ON "ResumeFile"("storageKey");
CREATE INDEX "ResumeFile_userId_idx" ON "ResumeFile"("userId");

CREATE TABLE "Organization" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "sectorId" TEXT,
  "sectorName" TEXT NOT NULL,
  "state" TEXT NOT NULL,
  "orgType" TEXT NOT NULL,
  "verificationTier" TEXT NOT NULL DEFAULT 'pending',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Organization_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Organization_sectorId_fkey" FOREIGN KEY ("sectorId") REFERENCES "Sector"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "Organization_name_key" ON "Organization"("name");

CREATE TABLE "DataSource" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "domain" TEXT NOT NULL,
  "feedType" TEXT NOT NULL,
  "cadence" TEXT NOT NULL,
  "lastCheckedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "trustScore" INTEGER NOT NULL DEFAULT 80,
  "status" TEXT NOT NULL DEFAULT 'active',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "DataSource_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "DataSource_name_key" ON "DataSource"("name");

CREATE TABLE "Opportunity" (
  "id" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "organizationId" TEXT,
  "organizationName" TEXT NOT NULL,
  "sectorId" TEXT,
  "sectorName" TEXT NOT NULL,
  "sourceId" TEXT,
  "sourceName" TEXT NOT NULL,
  "sourceType" "SourceType" NOT NULL DEFAULT 'demo_employer',
  "sourceUrl" TEXT,
  "category" "OpportunityCategory" NOT NULL,
  "workMode" "WorkMode" NOT NULL,
  "compensationLabel" TEXT NOT NULL,
  "minCompensationMonthlyINR" INTEGER NOT NULL DEFAULT 0,
  "maxCompensationMonthlyINR" INTEGER NOT NULL DEFAULT 0,
  "deadline" TIMESTAMP(3) NOT NULL,
  "publishedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "lastVerifiedAt" TIMESTAMP(3),
  "summary" TEXT NOT NULL,
  "responsibilities" TEXT[],
  "preferredSkills" TEXT[],
  "targetModes" "UserMode"[],
  "verificationStatus" "VerificationStatus" NOT NULL DEFAULT 'demo_sample',
  "isDemoData" BOOLEAN NOT NULL DEFAULT true,
  "status" "OpportunityStatus" NOT NULL DEFAULT 'active',
  "contentHash" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Opportunity_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Opportunity_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "Opportunity_sectorId_fkey" FOREIGN KEY ("sectorId") REFERENCES "Sector"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "Opportunity_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "DataSource"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "Opportunity_contentHash_key" ON "Opportunity"("contentHash");
CREATE INDEX "Opportunity_category_status_idx" ON "Opportunity"("category", "status");
CREATE INDEX "Opportunity_deadline_idx" ON "Opportunity"("deadline");

CREATE TABLE "OpportunityEligibility" (
  "id" TEXT NOT NULL,
  "opportunityId" TEXT NOT NULL,
  "minQualification" "QualificationLevel" NOT NULL,
  "minExperienceYears" INTEGER NOT NULL DEFAULT 0,
  "maxExperienceYears" INTEGER,
  "allowedStates" TEXT[],
  "ageRange" TEXT,
  "mandatoryCriteria" TEXT[],
  CONSTRAINT "OpportunityEligibility_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "OpportunityEligibility_opportunityId_fkey" FOREIGN KEY ("opportunityId") REFERENCES "Opportunity"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "OpportunityEligibility_opportunityId_key" ON "OpportunityEligibility"("opportunityId");

CREATE TABLE "OpportunityRequiredSkill" (
  "opportunityId" TEXT NOT NULL,
  "skillId" TEXT NOT NULL,
  CONSTRAINT "OpportunityRequiredSkill_pkey" PRIMARY KEY ("opportunityId", "skillId"),
  CONSTRAINT "OpportunityRequiredSkill_opportunityId_fkey" FOREIGN KEY ("opportunityId") REFERENCES "Opportunity"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "OpportunityRequiredSkill_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "Skill"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "OpportunityLocation" (
  "id" TEXT NOT NULL,
  "opportunityId" TEXT NOT NULL,
  "state" TEXT NOT NULL,
  "district" TEXT NOT NULL,
  "city" TEXT NOT NULL,
  "isPrimary" BOOLEAN NOT NULL DEFAULT true,
  CONSTRAINT "OpportunityLocation_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "OpportunityLocation_opportunityId_fkey" FOREIGN KEY ("opportunityId") REFERENCES "Opportunity"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "OpportunityLocation_state_district_city_idx" ON "OpportunityLocation"("state", "district", "city");

CREATE TABLE "Application" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "opportunityId" TEXT NOT NULL,
  "status" "ApplicationStatus" NOT NULL DEFAULT 'saved',
  "reminderDate" TIMESTAMP(3),
  "reminderText" TEXT,
  "appliedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Application_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Application_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "Application_opportunityId_fkey" FOREIGN KEY ("opportunityId") REFERENCES "Opportunity"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "Application_userId_opportunityId_key" ON "Application"("userId", "opportunityId");

CREATE TABLE "ApplicationNote" (
  "id" TEXT NOT NULL,
  "applicationId" TEXT NOT NULL,
  "content" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "ApplicationNote_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "ApplicationNote_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "Application"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "CareerPathway" (
  "id" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "sector" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "targetModes" "UserMode"[],
  "entryQualification" "QualificationLevel" NOT NULL,
  "typicalSalaryRangeINR" TEXT NOT NULL,
  "demandOutlook" TEXT NOT NULL,
  "coreSkills" TEXT[],
  "stagesJson" JSONB NOT NULL,
  "nextSteps" TEXT[],
  "isDemoData" BOOLEAN NOT NULL DEFAULT true,
  CONSTRAINT "CareerPathway_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "CareerPathway_title_key" ON "CareerPathway"("title");

CREATE TABLE "CareerRecommendation" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "pathwayId" TEXT NOT NULL,
  "eligible" BOOLEAN NOT NULL,
  "relevancePct" INTEGER NOT NULL,
  "rationale" TEXT NOT NULL,
  "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "CareerRecommendation_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "CareerRecommendation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "CareerRecommendation_pathwayId_fkey" FOREIGN KEY ("pathwayId") REFERENCES "CareerPathway"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "CareerRecommendation_userId_pathwayId_key" ON "CareerRecommendation"("userId", "pathwayId");

CREATE TABLE "SkillGapAssessment" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "pathwayId" TEXT NOT NULL,
  "matchedSkills" TEXT[],
  "missingSkills" TEXT[],
  "assessedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "SkillGapAssessment_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "SkillGapAssessment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "SkillGapAssessment_pathwayId_fkey" FOREIGN KEY ("pathwayId") REFERENCES "CareerPathway"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "SkillGapAssessment_userId_pathwayId_key" ON "SkillGapAssessment"("userId", "pathwayId");

CREATE TABLE "LearningResource" (
  "id" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "provider" TEXT NOT NULL,
  "skillCategory" TEXT NOT NULL,
  "sector" TEXT NOT NULL,
  "level" TEXT NOT NULL,
  "durationLabel" TEXT NOT NULL,
  "format" TEXT NOT NULL,
  "costType" TEXT NOT NULL,
  "skillsCovered" TEXT[],
  "certificateIncluded" BOOLEAN NOT NULL DEFAULT true,
  "targetModes" "UserMode"[],
  "isDemoData" BOOLEAN NOT NULL DEFAULT true,
  CONSTRAINT "LearningResource_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "LearningResource_title_key" ON "LearningResource"("title");

CREATE TABLE "LearningEnrollment" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "resourceId" TEXT NOT NULL,
  "progressPct" INTEGER NOT NULL DEFAULT 0,
  "enrolledAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "LearningEnrollment_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "LearningEnrollment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "LearningEnrollment_resourceId_fkey" FOREIGN KEY ("resourceId") REFERENCES "LearningResource"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "LearningEnrollment_userId_resourceId_key" ON "LearningEnrollment"("userId", "resourceId");

CREATE TABLE "GovernmentScheme" (
  "id" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "kind" "SchemeKind" NOT NULL,
  "ministryOrBody" TEXT NOT NULL,
  "level" "SchemeLevel" NOT NULL,
  "stateCoverage" TEXT NOT NULL,
  "targetModes" "UserMode"[],
  "minQualification" "QualificationLevel" NOT NULL,
  "eligibilitySummary" TEXT[],
  "benefitsSummary" TEXT NOT NULL,
  "deadline" TIMESTAMP(3) NOT NULL,
  "sourcePortalLabel" TEXT NOT NULL,
  "verificationStatus" "VerificationStatus" NOT NULL DEFAULT 'demo_sample',
  "isDemoData" BOOLEAN NOT NULL DEFAULT true,
  CONSTRAINT "GovernmentScheme_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "GovernmentScheme_title_key" ON "GovernmentScheme"("title");

CREATE TABLE "Scholarship" (
  "id" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "providerBody" TEXT NOT NULL,
  "level" "SchemeLevel" NOT NULL,
  "stateCoverage" TEXT NOT NULL,
  "minQualification" "QualificationLevel" NOT NULL,
  "awardSummary" TEXT NOT NULL,
  "deadline" TIMESTAMP(3) NOT NULL,
  "sourcePortalLabel" TEXT NOT NULL,
  "isDemoData" BOOLEAN NOT NULL DEFAULT true,
  CONSTRAINT "Scholarship_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Scholarship_title_key" ON "Scholarship"("title");

CREATE TABLE "VerificationRecord" (
  "id" TEXT NOT NULL,
  "opportunityId" TEXT NOT NULL,
  "submittedBy" TEXT NOT NULL,
  "status" "VerificationStatus" NOT NULL DEFAULT 'pending_review',
  "reviewerNote" TEXT,
  "reviewedById" TEXT,
  "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "reviewedAt" TIMESTAMP(3),
  CONSTRAINT "VerificationRecord_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "VerificationRecord_opportunityId_fkey" FOREIGN KEY ("opportunityId") REFERENCES "Opportunity"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "VerificationRecord_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE "ReportedListing" (
  "id" TEXT NOT NULL,
  "opportunityId" TEXT NOT NULL,
  "reason" TEXT NOT NULL,
  "details" TEXT NOT NULL,
  "reportedById" TEXT,
  "reportedByEmail" TEXT NOT NULL,
  "resolutionStatus" "ReportResolutionStatus" NOT NULL DEFAULT 'open',
  "reportedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "resolvedAt" TIMESTAMP(3),
  CONSTRAINT "ReportedListing_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "ReportedListing_opportunityId_fkey" FOREIGN KEY ("opportunityId") REFERENCES "Opportunity"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "ReportedListing_reportedById_fkey" FOREIGN KEY ("reportedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE "Notification" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "body" TEXT NOT NULL,
  "category" "NotificationCategory" NOT NULL DEFAULT 'system',
  "read" BOOLEAN NOT NULL DEFAULT false,
  "actionRoute" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Notification_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "UserSettings" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "largeText" BOOLEAN NOT NULL DEFAULT false,
  "highContrast" BOOLEAN NOT NULL DEFAULT false,
  "reducedMotion" BOOLEAN NOT NULL DEFAULT false,
  "preferredLanguage" TEXT NOT NULL DEFAULT 'en',
  "profileDiscoverable" BOOLEAN NOT NULL DEFAULT true,
  "showSavedActivity" BOOLEAN NOT NULL DEFAULT true,
  "allowModeRecommendations" BOOLEAN NOT NULL DEFAULT true,
  "deadlineReminders" BOOLEAN NOT NULL DEFAULT true,
  "eligibilityAlerts" BOOLEAN NOT NULL DEFAULT true,
  "schemeUpdates" BOOLEAN NOT NULL DEFAULT true,
  "weeklyDigest" BOOLEAN NOT NULL DEFAULT false,
  CONSTRAINT "UserSettings_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "UserSettings_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "UserSettings_userId_key" ON "UserSettings"("userId");

CREATE TABLE "ConsentRecord" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "consentType" TEXT NOT NULL,
  "granted" BOOLEAN NOT NULL,
  "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "ipAddress" TEXT,
  CONSTRAINT "ConsentRecord_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "ConsentRecord_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "AuditLog" (
  "id" TEXT NOT NULL,
  "actorId" TEXT,
  "actorEmail" TEXT NOT NULL,
  "action" TEXT NOT NULL,
  "targetType" TEXT NOT NULL,
  "targetLabel" TEXT NOT NULL,
  "outcome" TEXT NOT NULL DEFAULT 'success',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "AuditLog_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
