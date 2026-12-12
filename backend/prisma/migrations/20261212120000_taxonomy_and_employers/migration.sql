-- Additive migration for India-wide 29+ Industry & Sub-sector Taxonomy, JobRole Catalogue, Employer Profiles, and Scheme/Learning metadata

ALTER TABLE "Sector" ADD COLUMN IF NOT EXISTS "displayOrder" INTEGER NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS "SubSector" (
  "id" TEXT NOT NULL,
  "sectorId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "description" TEXT,
  CONSTRAINT "SubSector_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "SubSector_sectorId_fkey" FOREIGN KEY ("sectorId") REFERENCES "Sector"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX IF NOT EXISTS "SubSector_sectorId_name_key" ON "SubSector"("sectorId", "name");
CREATE INDEX IF NOT EXISTS "SubSector_slug_idx" ON "SubSector"("slug");

CREATE TABLE IF NOT EXISTS "JobRole" (
  "id" TEXT NOT NULL,
  "standardTitle" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "alternativeTitles" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "sectorId" TEXT,
  "sectorName" TEXT NOT NULL,
  "subSectorId" TEXT,
  "subSectorName" TEXT NOT NULL,
  "jobFamily" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "responsibilities" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "technicalSkills" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "softSkills" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "educationalQualifications" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "degreeDiplomaPathways" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "certificationsLicences" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "entryRequirements" TEXT NOT NULL,
  "experienceLevel" TEXT NOT NULL,
  "experienceMinYears" INTEGER NOT NULL DEFAULT 0,
  "experienceMaxYears" INTEGER,
  "careerProgression" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "relatedRoleSlugs" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "employmentTypes" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "workEnvironments" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "searchKeywords" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "learningTopics" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "recommendedModes" "UserMode"[] DEFAULT ARRAY[]::"UserMode"[],
  "isDemoData" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "JobRole_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "JobRole_sectorId_fkey" FOREIGN KEY ("sectorId") REFERENCES "Sector"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "JobRole_subSectorId_fkey" FOREIGN KEY ("subSectorId") REFERENCES "SubSector"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE UNIQUE INDEX IF NOT EXISTS "JobRole_standardTitle_key" ON "JobRole"("standardTitle");
CREATE UNIQUE INDEX IF NOT EXISTS "JobRole_slug_key" ON "JobRole"("slug");
CREATE INDEX IF NOT EXISTS "JobRole_sectorName_subSectorName_idx" ON "JobRole"("sectorName", "subSectorName");
CREATE INDEX IF NOT EXISTS "JobRole_experienceLevel_idx" ON "JobRole"("experienceLevel");

CREATE TABLE IF NOT EXISTS "JobRoleSkill" (
  "jobRoleId" TEXT NOT NULL,
  "skillId" TEXT NOT NULL,
  "isTechnical" BOOLEAN NOT NULL DEFAULT true,
  CONSTRAINT "JobRoleSkill_pkey" PRIMARY KEY ("jobRoleId", "skillId"),
  CONSTRAINT "JobRoleSkill_jobRoleId_fkey" FOREIGN KEY ("jobRoleId") REFERENCES "JobRole"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "JobRoleSkill_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "Skill"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE "Organization" ADD COLUMN IF NOT EXISTS "slug" TEXT;
ALTER TABLE "Organization" ADD COLUMN IF NOT EXISTS "headquartersCity" TEXT;
ALTER TABLE "Organization" ADD COLUMN IF NOT EXISTS "companySize" TEXT NOT NULL DEFAULT 'Medium (50-249)';
ALTER TABLE "Organization" ADD COLUMN IF NOT EXISTS "description" TEXT;
ALTER TABLE "Organization" ADD COLUMN IF NOT EXISTS "websiteUrl" TEXT;
ALTER TABLE "Organization" ADD COLUMN IF NOT EXISTS "isDemoData" BOOLEAN NOT NULL DEFAULT true;
CREATE UNIQUE INDEX IF NOT EXISTS "Organization_slug_key" ON "Organization"("slug");

ALTER TABLE "Opportunity" ADD COLUMN IF NOT EXISTS "organizationType" TEXT;
ALTER TABLE "Opportunity" ADD COLUMN IF NOT EXISTS "employerSize" TEXT;
ALTER TABLE "Opportunity" ADD COLUMN IF NOT EXISTS "subSectorName" TEXT;
ALTER TABLE "Opportunity" ADD COLUMN IF NOT EXISTS "jobRoleId" TEXT;
ALTER TABLE "Opportunity" ADD COLUMN IF NOT EXISTS "jobRoleTitle" TEXT;
ALTER TABLE "Opportunity" ADD COLUMN IF NOT EXISTS "externalApplyUrl" TEXT;
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'Opportunity_jobRoleId_fkey'
  ) THEN
    ALTER TABLE "Opportunity"
      ADD CONSTRAINT "Opportunity_jobRoleId_fkey"
      FOREIGN KEY ("jobRoleId") REFERENCES "JobRole"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;

ALTER TABLE "LearningResource" ADD COLUMN IF NOT EXISTS "hostingType" TEXT NOT NULL DEFAULT 'External Platform';
ALTER TABLE "LearningResource" ADD COLUMN IF NOT EXISTS "externalUrl" TEXT;

ALTER TABLE "GovernmentScheme" ADD COLUMN IF NOT EXISTS "requiredDocuments" TEXT[] DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "GovernmentScheme" ADD COLUMN IF NOT EXISTS "applicationProcedure" TEXT[] DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "GovernmentScheme" ADD COLUMN IF NOT EXISTS "officialSourceUrl" TEXT;
