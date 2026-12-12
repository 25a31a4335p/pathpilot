import type { Opportunity, UserProfile } from '@/types';
import { QUALIFICATION_LABELS, QUALIFICATION_RANK } from './format';

export interface EligibilityAssessment {
  isEligible: boolean;
  checks: {
    label: string;
    passed: boolean;
    detail: string;
  }[];
  relevanceScore: number; // 0-100 based on skills, sector, mode, location
  matchedSkills: string[];
  missingSkills: string[];
}

export function evaluateOpportunityFit(
  opportunity: Opportunity,
  user: UserProfile | null,
): EligibilityAssessment {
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

  const userQualRank = QUALIFICATION_RANK[user.highestQualification] ?? 1;
  const minQualRank = QUALIFICATION_RANK[opportunity.eligibility.minQualification] ?? 1;
  const qualPassed = userQualRank >= minQualRank;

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

  const checks = [
    {
      label: 'Minimum Qualification',
      passed: qualPassed,
      detail: `Requires ${QUALIFICATION_LABELS[opportunity.eligibility.minQualification]} (You: ${QUALIFICATION_LABELS[user.highestQualification]})`,
    },
    {
      label: 'Experience Band',
      passed: expPassed,
      detail:
        opportunity.eligibility.maxExperienceYears !== undefined
          ? `Requires ${opportunity.eligibility.minExperienceYears}–${opportunity.eligibility.maxExperienceYears} yrs (You: ${user.yearsOfExperience} yrs)`
          : `Requires ${opportunity.eligibility.minExperienceYears}+ yrs (You: ${user.yearsOfExperience} yrs)`,
    },
    {
      label: 'Geographic Eligibility',
      passed: statePassed,
      detail:
        allowedStates && allowedStates.length > 0
          ? `Open to ${allowedStates.join(', ')} (You: ${user.state})`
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

  // Relevance is intentionally separate from hard eligibility!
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
