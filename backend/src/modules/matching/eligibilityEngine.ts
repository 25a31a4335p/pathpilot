import type { OpportunityDTO, QualificationLevel, UserProfileDTO } from '../../types/domain.js';

export const QUALIFICATION_RANK: Record<QualificationLevel, number> = {
  '10th_pass': 1,
  '12th_pass': 2,
  vocational_certified: 2,
  iti_diploma: 3,
  graduate: 4,
  postgraduate: 5,
  doctorate: 6,
};

export interface EligibilityCheckItem {
  label: string;
  passed: boolean;
  detail: string;
}

export interface OpportunityFitResult {
  isEligible: boolean;
  checks: EligibilityCheckItem[];
  relevanceScore: number;
  matchedSkills: string[];
  missingSkills: string[];
}

export function evaluateOpportunityFit(
  opportunity: OpportunityDTO,
  user: UserProfileDTO | null,
): OpportunityFitResult {
  if (!user) {
    return {
      isEligible: true,
      checks: [
        {
          label: 'Profile comparison',
          passed: true,
          detail: 'Sign in and complete your profile to evaluate personal eligibility.',
        },
      ],
      relevanceScore: 50,
      matchedSkills: [],
      missingSkills: opportunity.requiredSkills,
    };
  }

  const userRank = QUALIFICATION_RANK[user.highestQualification] ?? 1;
  const minRank = QUALIFICATION_RANK[opportunity.eligibility.minQualification] ?? 1;
  const qualPassed = userRank >= minRank;

  const expPassed =
    user.yearsOfExperience >= opportunity.eligibility.minExperienceYears &&
    (opportunity.eligibility.maxExperienceYears === undefined ||
      user.yearsOfExperience <= opportunity.eligibility.maxExperienceYears);

  const allowedStates = opportunity.eligibility.allowedStates;
  const statePassed =
    !allowedStates ||
    allowedStates.length === 0 ||
    allowedStates.includes(user.state) ||
    opportunity.workMode === 'remote';

  const checks: EligibilityCheckItem[] = [
    {
      label: 'Minimum Qualification',
      passed: qualPassed,
      detail: `Requires ${opportunity.eligibility.minQualification} (User: ${user.highestQualification})`,
    },
    {
      label: 'Experience Band',
      passed: expPassed,
      detail:
        opportunity.eligibility.maxExperienceYears !== undefined
          ? `Requires ${opportunity.eligibility.minExperienceYears}-${opportunity.eligibility.maxExperienceYears} yrs (User: ${user.yearsOfExperience} yrs)`
          : `Requires ${opportunity.eligibility.minExperienceYears}+ yrs (User: ${user.yearsOfExperience} yrs)`,
    },
    {
      label: 'Geographic Eligibility',
      passed: statePassed,
      detail:
        allowedStates && allowedStates.length > 0
          ? `Open to ${allowedStates.join(', ')} (User: ${user.state})`
          : 'Open across India',
    },
  ];

  const userSkillsLower = new Set(user.skills.map((s) => s.toLowerCase()));
  const matchedSkills = opportunity.requiredSkills.filter((s) =>
    userSkillsLower.has(s.toLowerCase()),
  );
  const missingSkills = opportunity.requiredSkills.filter(
    (s) => !userSkillsLower.has(s.toLowerCase()),
  );

  let relevance = 25;
  if (opportunity.requiredSkills.length > 0) {
    relevance += Math.round((matchedSkills.length / opportunity.requiredSkills.length) * 40);
  } else {
    relevance += 30;
  }
  if (user.preferredSectors.includes(opportunity.sector)) relevance += 15;
  if (opportunity.targetModes.includes(user.mode)) relevance += 12;
  if (
    user.preferredLocations.includes(opportunity.state) ||
    user.state === opportunity.state ||
    opportunity.workMode === 'remote'
  ) {
    relevance += 8;
  }

  return {
    isEligible: checks.every((c) => c.passed),
    checks,
    relevanceScore: Math.min(99, relevance),
    matchedSkills,
    missingSkills,
  };
}
