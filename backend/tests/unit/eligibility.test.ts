import { describe, expect, it } from 'vitest';
import { evaluateOpportunityFit } from '../../src/modules/matching/eligibilityEngine.js';
import { SEED_OPPORTUNITIES } from '../../src/modules/store/seedData.js';
import type { UserProfileDTO } from '../../src/types/domain.js';

const baseUser: UserProfileDTO = {
  id: 'u-1',
  fullName: 'Test Candidate',
  email: 'test@pathpilot.in',
  headline: 'MIS Analyst',
  mode: 'job_seeker',
  role: 'user',
  onboardingCompleted: true,
  highestQualification: 'graduate',
  yearsOfExperience: 2,
  state: 'Maharashtra',
  district: 'Pune',
  city: 'Pune',
  preferredLocations: ['Maharashtra'],
  preferredSectors: ['Healthcare & Allied Sciences'],
  skills: ['Data Analysis', 'Excel & MIS Reporting'],
  languages: ['English', 'Hindi'],
  education: [],
  experience: [],
  certifications: [],
  updatedAt: '2026-12-12',
};

describe('Eligibility vs Relevance Engine', () => {
  it('distinguishes hard eligibility from skill relevance', () => {
    const healthAnalyst = SEED_OPPORTUNITIES.find((o) => o.id === 'opp-demo-002')!;
    const fit = evaluateOpportunityFit(healthAnalyst, baseUser);

    expect(fit.isEligible).toBe(true);
    expect(fit.matchedSkills).toContain('Data Analysis');
    expect(fit.missingSkills).toContain('Public Policy Research');
    expect(fit.relevanceScore).toBeGreaterThan(60);
  });

  it('flags qualification mismatch while still computing skill relevance', () => {
    const psuFinance = SEED_OPPORTUNITIES.find((o) => o.id === 'opp-demo-006')!;
    const fit = evaluateOpportunityFit(psuFinance, baseUser);

    expect(fit.isEligible).toBe(false);
    expect(fit.checks.find((c) => c.label === 'Minimum Qualification')?.passed).toBe(false);
  });
});
