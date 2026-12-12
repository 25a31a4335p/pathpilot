import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import {
  COMMON_SKILLS,
  INDIA_INDUSTRIES_CATALOG,
  INDIA_JOB_ROLES_CATALOG,
  INDIA_STATES_CATALOG,
  SEED_COURSES,
  SEED_OPPORTUNITIES,
  SEED_ORGS,
  SEED_PATHWAYS,
  SEED_REPORTS,
  SEED_SCHEMES,
  SEED_SOURCES,
  SEED_VERIFICATION_QUEUE,
} from '../src/modules/store/seedData.js';
import { hashPassword } from '../src/utils/crypto.js';
import { computeOpportunityContentHash } from '../src/integrations/recruitment/connector.js';

const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/pathpilot?schema=public',
});
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

async function main() {
  // 1. Seed Roles & Permissions
  const adminPerm = await prisma.permission.upsert({
    where: { code: 'admin:manage_all' },
    create: { code: 'admin:manage_all', description: 'Manage listings, verification, users, and sources' },
    update: {},
  });
  const userPerm = await prisma.permission.upsert({
    where: { code: 'user:workspace' },
    create: { code: 'user:workspace', description: 'Access personal career workspace' },
    update: {},
  });

  const adminRole = await prisma.role.upsert({
    where: { name: 'admin' },
    create: { name: 'admin', description: 'Platform administrator' },
    update: {},
  });
  const userRole = await prisma.role.upsert({
    where: { name: 'user' },
    create: { name: 'user', description: 'Standard user account' },
    update: {},
  });

  await prisma.rolePermission.upsert({
    where: { roleId_permissionId: { roleId: adminRole.id, permissionId: adminPerm.id } },
    create: { roleId: adminRole.id, permissionId: adminPerm.id },
    update: {},
  });
  await prisma.rolePermission.upsert({
    where: { roleId_permissionId: { roleId: userRole.id, permissionId: userPerm.id } },
    create: { roleId: userRole.id, permissionId: userPerm.id },
    update: {},
  });

  // 2. Seed Indian States & Districts
  for (const st of INDIA_STATES_CATALOG) {
    const stateRow = await prisma.indianState.upsert({
      where: { name: st.name },
      create: { name: st.name, code: st.code, isUt: st.isUt },
      update: { code: st.code, isUt: st.isUt },
    });
    for (const districtName of st.districts) {
      await prisma.district.upsert({
        where: { stateId_name: { stateId: stateRow.id, name: districtName } },
        create: { stateId: stateRow.id, name: districtName },
        update: {},
      });
    }
  }

  // 3. Seed 29 Indian Industries, Sub-Sectors, Skills & Job-Role Taxonomy
  const sectorMap = new Map<string, string>();
  const subSectorMap = new Map<string, string>();
  for (const ind of INDIA_INDUSTRIES_CATALOG) {
    const existingSector = await prisma.sector.findFirst({
      where: { OR: [{ name: ind.name }, { slug: ind.slug }] },
    });
    const sectorRow = existingSector
      ? await prisma.sector.update({
          where: { id: existingSector.id },
          data: {
            name: ind.name,
            slug: ind.slug,
            description: ind.description,
            displayOrder: ind.displayOrder,
          },
        })
      : await prisma.sector.create({
          data: {
            name: ind.name,
            slug: ind.slug,
            description: ind.description,
            displayOrder: ind.displayOrder,
          },
        });
    sectorMap.set(ind.name, sectorRow.id);

    for (const subName of ind.subSectors) {
      const subSlug = subName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const subRow = await prisma.subSector.upsert({
        where: { sectorId_name: { sectorId: sectorRow.id, name: subName } },
        create: {
          sectorId: sectorRow.id,
          name: subName,
          slug: subSlug,
        },
        update: { slug: subSlug },
      });
      subSectorMap.set(`${ind.name}::${subName}`, subRow.id);
    }
  }

  for (const skillName of COMMON_SKILLS) {
    const slug = skillName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const existingSkill = await prisma.skill.findFirst({
      where: { OR: [{ name: skillName }, { slug }] },
    });
    if (!existingSkill) {
      await prisma.skill.create({ data: { name: skillName, slug } });
    }
  }

  const jobRoleIdByTitle = new Map<string, string>();
  for (const roleDef of INDIA_JOB_ROLES_CATALOG) {
    const sectorId = sectorMap.get(roleDef.sectorName) ?? null;
    const subSectorId = subSectorMap.get(`${roleDef.sectorName}::${roleDef.subSectorName}`) ?? null;
    const roleData = {
      alternativeTitles: roleDef.alternativeTitles,
      sectorId,
      sectorName: roleDef.sectorName,
      subSectorId,
      subSectorName: roleDef.subSectorName,
      jobFamily: roleDef.jobFamily,
      description: roleDef.description,
      responsibilities: roleDef.responsibilities,
      technicalSkills: roleDef.technicalSkills,
      softSkills: roleDef.softSkills,
      educationalQualifications: roleDef.educationalQualifications,
      degreeDiplomaPathways: roleDef.degreeDiplomaPathways,
      certificationsLicences: roleDef.certificationsLicences,
      entryRequirements: roleDef.entryRequirements,
      experienceLevel: roleDef.experienceLevel,
      experienceMinYears: roleDef.experienceMinYears,
      experienceMaxYears: roleDef.experienceMaxYears ?? null,
      careerProgression: roleDef.careerProgression,
      relatedRoleSlugs: roleDef.relatedRoleSlugs,
      employmentTypes: roleDef.employmentTypes,
      workEnvironments: roleDef.workEnvironments,
      searchKeywords: roleDef.searchKeywords,
      learningTopics: roleDef.learningTopics,
      recommendedModes: roleDef.recommendedModes,
    };
    const existingRole = await prisma.jobRole.findFirst({
      where: { OR: [{ standardTitle: roleDef.standardTitle }, { slug: roleDef.slug }] },
    });
    const roleRow = existingRole
      ? await prisma.jobRole.update({
          where: { id: existingRole.id },
          data: { standardTitle: roleDef.standardTitle, slug: roleDef.slug, ...roleData },
        })
      : await prisma.jobRole.create({
          data: {
            id: roleDef.id,
            standardTitle: roleDef.standardTitle,
            slug: roleDef.slug,
            isDemoData: true,
            ...roleData,
          },
        });
    jobRoleIdByTitle.set(roleDef.standardTitle, roleRow.id);

    for (const skName of roleDef.technicalSkills) {
      const skSlug = skName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      let skill = await prisma.skill.findFirst({
        where: { OR: [{ name: skName }, { slug: skSlug }] },
      });
      if (!skill) {
        skill = await prisma.skill.create({ data: { name: skName, slug: skSlug } });
      }
      await prisma.jobRoleSkill.upsert({
        where: { jobRoleId_skillId: { jobRoleId: roleRow.id, skillId: skill.id } },
        create: { jobRoleId: roleRow.id, skillId: skill.id, isTechnical: true },
        update: {},
      });
    }
  }

  // 4. Seed Organizations & Sources
  for (const org of SEED_ORGS) {
    const orgSlug = org.slug || org.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const existingOrg = await prisma.organization.findFirst({
      where: { OR: [{ name: org.name }, { slug: orgSlug }] },
    });
    const orgData = {
      slug: orgSlug,
      sectorId: sectorMap.get(org.sector) ?? null,
      sectorName: org.sector,
      state: org.state,
      headquartersCity: org.headquartersCity ?? null,
      orgType: org.orgType,
      companySize: org.companySize || 'Medium (50-249)',
      description: org.description ?? null,
      websiteUrl: org.websiteUrl ?? null,
      verificationTier: org.verificationTier,
    };
    if (existingOrg) {
      await prisma.organization.update({ where: { id: existingOrg.id }, data: orgData });
    } else {
      await prisma.organization.create({
        data: { id: org.id, name: org.name, isDemoData: true, ...orgData },
      });
    }
  }

  for (const src of SEED_SOURCES) {
    await prisma.dataSource.upsert({
      where: { name: src.name },
      create: {
        id: src.id,
        name: src.name,
        domain: src.domain,
        feedType: src.feedType,
        cadence: src.cadence,
        trustScore: src.trustScore,
        status: src.status,
      },
      update: {},
    });
  }

  // 5. Seed Demo Opportunities
  for (const opp of SEED_OPPORTUNITIES) {
    const contentHash = computeOpportunityContentHash({
      title: opp.title,
      organizationName: opp.organization,
      category: opp.category,
      deadline: opp.deadline,
    });

    const minQual =
      opp.eligibility.minQualification === '10th_pass'
        ? 'tenth_pass'
        : opp.eligibility.minQualification === '12th_pass'
          ? 'twelfth_pass'
          : opp.eligibility.minQualification;

    await prisma.opportunity.upsert({
      where: { id: opp.id },
      create: {
        id: opp.id,
        title: opp.title,
        organizationName: opp.organization,
        organizationType: opp.organizationType ?? null,
        employerSize: opp.employerSize ?? null,
        sectorId: sectorMap.get(opp.sector) ?? null,
        sectorName: opp.sector,
        subSectorName: opp.subSectorName ?? null,
        jobRoleId: opp.jobRoleTitle ? jobRoleIdByTitle.get(opp.jobRoleTitle) ?? null : null,
        jobRoleTitle: opp.jobRoleTitle ?? null,
        sourceName: opp.sourceName,
        sourceType: opp.sourceType,
        sourceUrl: opp.sourceUrl ?? null,
        externalApplyUrl: opp.externalApplyUrl ?? null,
        category: opp.category,
        workMode: opp.workMode,
        compensationLabel: opp.compensationLabel,
        minCompensationMonthlyINR: opp.minCompensationMonthlyINR,
        maxCompensationMonthlyINR: opp.maxCompensationMonthlyINR,
        deadline: new Date(opp.deadline),
        publishedAt: new Date(opp.publishedAt),
        lastVerifiedAt: opp.lastVerifiedAt ? new Date(opp.lastVerifiedAt) : null,
        summary: opp.summary,
        responsibilities: opp.responsibilities,
        preferredSkills: opp.preferredSkills,
        targetModes: opp.targetModes,
        verificationStatus: opp.verificationStatus,
        isDemoData: opp.isDemoData,
        status: opp.status,
        contentHash,
        locations: {
          create: { state: opp.state, district: opp.district, city: opp.city, isPrimary: true },
        },
        eligibility: {
          create: {
            minQualification: minQual,
            minExperienceYears: opp.eligibility.minExperienceYears,
            maxExperienceYears: opp.eligibility.maxExperienceYears,
            allowedStates: opp.eligibility.allowedStates || [],
            ageRange: opp.eligibility.ageRange,
            mandatoryCriteria: opp.eligibility.mandatoryCriteria,
          },
        },
      },
      update: {
        title: opp.title,
        organizationName: opp.organization,
        organizationType: opp.organizationType ?? null,
        employerSize: opp.employerSize ?? null,
        sectorId: sectorMap.get(opp.sector) ?? null,
        sectorName: opp.sector,
        subSectorName: opp.subSectorName ?? null,
        jobRoleId: opp.jobRoleTitle ? jobRoleIdByTitle.get(opp.jobRoleTitle) ?? null : null,
        jobRoleTitle: opp.jobRoleTitle ?? null,
        category: opp.category,
        workMode: opp.workMode,
        compensationLabel: opp.compensationLabel,
        minCompensationMonthlyINR: opp.minCompensationMonthlyINR,
        maxCompensationMonthlyINR: opp.maxCompensationMonthlyINR,
        summary: opp.summary,
        responsibilities: opp.responsibilities,
        preferredSkills: opp.preferredSkills,
        targetModes: opp.targetModes,
        externalApplyUrl: opp.externalApplyUrl ?? null,
        lastVerifiedAt: opp.lastVerifiedAt ? new Date(opp.lastVerifiedAt) : null,
      },
    });

    for (const skillName of opp.requiredSkills) {
      const slug = skillName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      let skill = await prisma.skill.findFirst({
        where: { OR: [{ name: skillName }, { slug }] },
      });
      if (!skill) {
        skill = await prisma.skill.create({ data: { name: skillName, slug } });
      }
      await prisma.opportunityRequiredSkill.upsert({
        where: { opportunityId_skillId: { opportunityId: opp.id, skillId: skill.id } },
        create: { opportunityId: opp.id, skillId: skill.id },
        update: {},
      });
    }
  }

  for (const vq of SEED_VERIFICATION_QUEUE) {
    await prisma.verificationRecord.upsert({
      where: { id: vq.id },
      create: {
        id: vq.id,
        opportunityId: vq.opportunityId,
        submittedBy: vq.submittedBy,
        status: vq.status,
        reviewerNote: vq.reviewerNote,
      },
      update: {},
    });
  }

  // 6. Seed Career Pathways, Schemes, Courses, Reports
  for (const p of SEED_PATHWAYS) {
    const entryQual =
      p.entryQualification === '10th_pass'
        ? 'tenth_pass'
        : p.entryQualification === '12th_pass'
          ? 'twelfth_pass'
          : p.entryQualification;
    await prisma.careerPathway.upsert({
      where: { id: p.id },
      create: {
        id: p.id,
        title: p.title,
        sector: p.sector,
        description: p.description,
        targetModes: p.targetModes,
        entryQualification: entryQual,
        typicalSalaryRangeINR: p.typicalSalaryRangeINR,
        demandOutlook: p.demandOutlook,
        coreSkills: p.coreSkills,
        stagesJson: p.stages,
        nextSteps: p.nextSteps,
        isDemoData: true,
      },
      update: {},
    });
  }

  for (const s of SEED_SCHEMES) {
    const minQual =
      s.minQualification === '10th_pass'
        ? 'tenth_pass'
        : s.minQualification === '12th_pass'
          ? 'twelfth_pass'
          : s.minQualification;
    await prisma.governmentScheme.upsert({
      where: { id: s.id },
      create: {
        id: s.id,
        title: s.title,
        kind: s.kind,
        ministryOrBody: s.ministryOrBody,
        level: s.level,
        stateCoverage: s.stateCoverage,
        targetModes: s.targetModes,
        minQualification: minQual,
        eligibilitySummary: s.eligibilitySummary,
        benefitsSummary: s.benefitsSummary,
        requiredDocuments: s.requiredDocuments ?? [],
        applicationProcedure: s.applicationProcedure ?? [],
        deadline: new Date(s.deadline),
        sourcePortalLabel: s.sourcePortalLabel,
        officialSourceUrl: s.officialSourceUrl ?? null,
        verificationStatus: s.verificationStatus,
        isDemoData: true,
      },
      update: {
        requiredDocuments: s.requiredDocuments ?? [],
        applicationProcedure: s.applicationProcedure ?? [],
        officialSourceUrl: s.officialSourceUrl ?? null,
      },
    });
  }

  for (const c of SEED_COURSES) {
    await prisma.learningResource.upsert({
      where: { id: c.id },
      create: {
        id: c.id,
        title: c.title,
        provider: c.provider,
        skillCategory: c.skillCategory,
        sector: c.sector,
        level: c.level,
        durationLabel: c.durationLabel,
        format: c.format,
        costType: c.costType,
        skillsCovered: c.skillsCovered,
        certificateIncluded: c.certificateIncluded,
        hostingType: c.hostingType || 'PathPilot',
        externalUrl: c.externalUrl ?? null,
        targetModes: c.targetModes,
        isDemoData: true,
      },
      update: {
        hostingType: c.hostingType || 'PathPilot',
        externalUrl: c.externalUrl ?? null,
      },
    });
  }

  for (const rep of SEED_REPORTS) {
    await prisma.reportedListing.upsert({
      where: { id: rep.id },
      create: {
        id: rep.id,
        opportunityId: rep.opportunityId,
        reason: rep.reason,
        details: rep.details,
        reportedByEmail: rep.reportedBy,
        resolutionStatus: rep.resolutionStatus,
      },
      update: {},
    });
  }

  // 7. Seed Demo User & Admin (Development Credentials from env or safe local dev default)
  const demoPasswordHash = await hashPassword(process.env.SEED_DEMO_PASSWORD || 'PathPilot@2026');

  await prisma.user.upsert({
    where: { email: 'aarav.demo@pathpilot.in' },
    create: {
      email: 'aarav.demo@pathpilot.in',
      role: 'user',
      activeMode: 'job_seeker',
      onboardingCompleted: true,
      credential: { create: { passwordHash: demoPasswordHash } },
      profile: {
        create: {
          fullName: 'Aarav Kulkarni',
          headline: 'Operations & MIS Graduate exploring Analytics and Civic Programs',
          highestQualification: 'graduate',
          yearsOfExperience: 2,
          state: 'Maharashtra',
          district: 'Pune',
          city: 'Pune',
          preferredLocations: ['Maharashtra', 'Karnataka'],
          preferredSectors: ['Healthcare & Allied Sciences', 'Logistics & Supply Chain'],
          languages: ['English', 'Hindi', 'Marathi'],
        },
      },
      settings: { create: {} },
    },
    update: {},
  });

  await prisma.user.upsert({
    where: { email: 'admin@pathpilot.in' },
    create: {
      email: 'admin@pathpilot.in',
      role: 'admin',
      activeMode: 'employee',
      onboardingCompleted: true,
      credential: { create: { passwordHash: demoPasswordHash } },
      profile: {
        create: {
          fullName: 'Kavita Deshmukh (Seed Admin)',
          headline: 'Platform Operations & Verification Administrator',
          highestQualification: 'postgraduate',
          yearsOfExperience: 7,
          state: 'Karnataka',
          district: 'Bengaluru Urban',
          city: 'Bengaluru',
          preferredLocations: ['Karnataka'],
          preferredSectors: ['Civic & Public Administration'],
          languages: ['English', 'Hindi', 'Kannada'],
        },
      },
      settings: { create: {} },
    },
    update: {},
  });

  console.log('PathPilot database seed completed cleanly.');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
