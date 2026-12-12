import { env } from '../../config/env.js';
import type { QualificationLevel, UserProfileDTO } from '../../types/domain.js';
import { QUALIFICATION_RANK } from '../../modules/matching/eligibilityEngine.js';

export interface PathwayInput {
  id: string;
  title: string;
  sector: string;
  description: string;
  targetModes: string[];
  entryQualification: QualificationLevel;
  typicalSalaryRangeINR: string;
  demandOutlook: string;
  coreSkills: string[];
  stages: { stage: string; duration: string; focus: string }[];
  nextSteps: string[];
  isDemoData: boolean;
}

export interface CareerGuidanceOutput {
  pathwayId: string;
  title: string;
  eligible: boolean;
  relevanceScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  rationale: string;
  suggestedNextSteps: string[];
}

export interface CareerAdvisorProvider {
  recommendPathways(user: UserProfileDTO, pathways: PathwayInput[]): Promise<CareerGuidanceOutput[]>;
}

export class RuleBasedCareerAdvisor implements CareerAdvisorProvider {
  async recommendPathways(
    user: UserProfileDTO,
    pathways: PathwayInput[],
  ): Promise<CareerGuidanceOutput[]> {
    const userRank = QUALIFICATION_RANK[user.highestQualification] ?? 1;
    const userSkills = new Set(user.skills.map((s) => s.toLowerCase()));

    return pathways
      .map((pathway) => {
        const eligible = userRank >= (QUALIFICATION_RANK[pathway.entryQualification] ?? 1);
        const matchedSkills = pathway.coreSkills.filter((sk) => userSkills.has(sk.toLowerCase()));
        const missingSkills = pathway.coreSkills.filter((sk) => !userSkills.has(sk.toLowerCase()));

        const skillRatio =
          pathway.coreSkills.length > 0 ? matchedSkills.length / pathway.coreSkills.length : 0;
        const modeScore = pathway.targetModes.includes(user.mode) ? 20 : 5;
        const sectorScore = user.preferredSectors.includes(pathway.sector) ? 15 : 0;
        const relevanceScore = Math.min(98, Math.round(skillRatio * 65 + modeScore + sectorScore));

        const rationale = eligible
          ? `Meets ${pathway.entryQualification} entry requirement with ${matchedSkills.length}/${pathway.coreSkills.length} core skills matched.`
          : `Requires ${pathway.entryQualification} entry baseline; consider bridging certification before direct application.`;

        return {
          pathwayId: pathway.id,
          title: pathway.title,
          eligible,
          relevanceScore,
          matchedSkills,
          missingSkills,
          rationale,
          suggestedNextSteps: missingSkills.length
            ? [`Build ${missingSkills[0]} capability`, ...pathway.nextSteps]
            : pathway.nextSteps,
        };
      })
      .sort((a, b) => b.relevanceScore - a.relevanceScore);
  }
}

export function getCareerAdvisor(): CareerAdvisorProvider {
  // AI provider abstraction stays server-side only; defaults to deterministic rule-based engine
  void env.AI_PROVIDER;
  return new RuleBasedCareerAdvisor();
}
