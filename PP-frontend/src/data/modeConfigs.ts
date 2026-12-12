import type { OpportunityCategory, UserMode } from '@/types';

export interface ModeConfig {
  id: UserMode;
  label: string;
  tagline: string;
  description: string;
  welcomeHeading: string;
  welcomeSubtext: string;
  recommendedCategories: OpportunityCategory[];
  priorityModules: { label: string; to: string; description: string }[];
  quickActions: { label: string; to: string }[];
  insightFocus: string;
}

export const MODE_CONFIGS: Record<UserMode, ModeConfig> = {
  student: {
    id: 'student',
    label: 'Student',
    tagline: 'Internships, scholarships & campus-to-career pathways',
    description:
      'Discover vetted internships, apprenticeships, academic scholarships, and foundational skill tracks across India.',
    welcomeHeading: 'Build your academic & early-career launchpad',
    welcomeSubtext:
      'Focus on summer internships, scholarship deadlines, and NSQF-aligned skill readiness.',
    recommendedCategories: ['internship', 'apprenticeship', 'graduate_trainee', 'part_time'],
    priorityModules: [
      { label: 'Scholarships & Stipends', to: '/app/schemes', description: 'Track central & state student aid' },
      { label: 'Career Pathways', to: '/app/career', description: 'Compare entry roles by qualification' },
      { label: 'Skill Roadmaps', to: '/app/learning', description: 'Bridge campus-to-industry gaps' },
    ],
    quickActions: [
      { label: 'Browse Internships', to: '/app/opportunities?category=internship' },
      { label: 'Check Scholarships', to: '/app/schemes' },
      { label: 'Analyze Skill Gaps', to: '/app/career' },
    ],
    insightFocus: 'Internship readiness & scholarship eligibility windows',
  },
  job_seeker: {
    id: 'job_seeker',
    label: 'Job Seeker',
    tagline: 'Full-time roles, PSU drives & structured applications',
    description:
      'Match your qualifications against full-time industry roles, PSU notices, and public recruitment openings.',
    welcomeHeading: 'Target verified-fit roles with clear eligibility',
    welcomeSubtext:
      'Prioritize active recruitment windows, track application milestones, and close key skill gaps.',
    recommendedCategories: ['full_time', 'govt_recruitment', 'psu', 'graduate_trainee'],
    priorityModules: [
      { label: 'Opportunity Explorer', to: '/app/opportunities', description: 'Filter by state, sector & salary' },
      { label: 'Application Tracker', to: '/app/applications', description: 'Manage deadlines & interview notes' },
      { label: 'Qualification Match', to: '/app/career', description: 'Distinguish eligibility vs fit' },
    ],
    quickActions: [
      { label: 'Explore Full-Time Roles', to: '/app/opportunities?category=full_time' },
      { label: 'View PSU & Govt Samples', to: '/app/opportunities?category=psu' },
      { label: 'Update Resume', to: '/app/profile' },
    ],
    insightFocus: 'Shortlist conversion & eligibility match rate',
  },
  employee: {
    id: 'employee',
    label: 'Employee',
    tagline: 'Upskilling, internal mobility & lateral growth',
    description:
      'Plan your next role transition, benchmark emerging sector skills, and track industry certifications.',
    welcomeHeading: 'Advance into higher-impact roles & leadership',
    welcomeSubtext:
      'Identify adjacent high-demand roles, build leadership credentials, and prepare strategic transitions.',
    recommendedCategories: ['full_time', 'remote', 'contract', 'part_time'],
    priorityModules: [
      { label: 'Role Transition Paths', to: '/app/career', description: 'Map lateral & senior trajectories' },
      { label: 'Certification Tracker', to: '/app/learning', description: 'Maintain active credentials' },
      { label: 'Market Opportunities', to: '/app/opportunities', description: 'Monitor senior & hybrid roles' },
    ],
    quickActions: [
      { label: 'Explore Career Transitions', to: '/app/career' },
      { label: 'Track Certifications', to: '/app/learning' },
      { label: 'Browse Hybrid Roles', to: '/app/opportunities?workMode=hybrid' },
    ],
    insightFocus: 'Skill adjacency & lateral compensation benchmarks',
  },
  freelancer: {
    id: 'freelancer',
    label: 'Freelancer',
    tagline: 'Independent contracts, remote mandates & retainers',
    description:
      'Find project-based contracts, remote specialist engagements, and independent consulting opportunities.',
    welcomeHeading: 'Curate steady project mandates & retainers',
    welcomeSubtext:
      'Balance contract pipelines, tax/compliance readiness, and specialized portfolio credentials.',
    recommendedCategories: ['freelance', 'contract', 'remote', 'gig'],
    priorityModules: [
      { label: 'Contract & Remote Board', to: '/app/opportunities', description: 'Filter retainers & short projects' },
      { label: 'Client Pipeline Tracker', to: '/app/applications', description: 'Track proposals & follow-ups' },
      { label: 'MSME / Udyam Schemes', to: '/app/schemes', description: 'Explore solo-practitioner support' },
    ],
    quickActions: [
      { label: 'Find Freelance Mandates', to: '/app/opportunities?category=freelance' },
      { label: 'Browse Remote Contracts', to: '/app/opportunities?category=contract' },
      { label: 'Check Solo MSME Schemes', to: '/app/schemes' },
    ],
    insightFocus: 'Active retainer pipeline & high-margin skill specializations',
  },
  skilled_worker: {
    id: 'skilled_worker',
    label: 'Skilled Worker',
    tagline: 'Trades, apprenticeships, ITI roles & certified crafts',
    description:
      'Connect with industrial apprenticeships, manufacturing floor roles, renewable energy field work, and skill grants.',
    welcomeHeading: 'Turn hands-on trade mastery into stable livelihoods',
    welcomeSubtext:
      'Explore regional trade openings, NSQF certifications, and safety/tool support programs.',
    recommendedCategories: ['apprenticeship', 'full_time', 'gig', 'contract'],
    priorityModules: [
      { label: 'Trade & Field Openings', to: '/app/opportunities', description: 'Filter by district & ITI trade' },
      { label: 'Skill India & Trade Grants', to: '/app/schemes', description: 'Toolkits & certified training' },
      { label: 'Practical Workshops', to: '/app/learning', description: 'Upgrade EV, solar & CNC skills' },
    ],
    quickActions: [
      { label: 'Find Apprenticeships', to: '/app/opportunities?category=apprenticeship' },
      { label: 'Explore Trade Schemes', to: '/app/schemes' },
      { label: 'View District Openings', to: '/app/opportunities' },
    ],
    insightFocus: 'District-level demand & NSQF trade certification upgrades',
  },
  citizen: {
    id: 'citizen',
    label: 'Citizen',
    tagline: 'Public welfare schemes, civic fellowships & local programs',
    description:
      'Navigate public welfare entitlements, civic fellowships, digital literacy drives, and state-level initiatives.',
    welcomeHeading: 'Navigate public schemes & civic opportunities clearly',
    welcomeSubtext:
      'Verify eligibility rules, compare state vs central initiatives, and track application timelines.',
    recommendedCategories: ['govt_recruitment', 'part_time', 'apprenticeship', 'internship'],
    priorityModules: [
      { label: 'Schemes & Welfare Index', to: '/app/schemes', description: 'Search central & state programs' },
      { label: 'Civic & Public Notices', to: '/app/opportunities', description: 'Review public-sector opportunities' },
      { label: 'Digital Skill Programs', to: '/app/learning', description: 'Free civic & digital literacy tracks' },
    ],
    quickActions: [
      { label: 'Explore Govt Schemes', to: '/app/schemes' },
      { label: 'Browse Public Sector Samples', to: '/app/opportunities?category=govt_recruitment' },
      { label: 'Review Profile Eligibility', to: '/app/profile' },
    ],
    insightFocus: 'Scheme eligibility clarity & document readiness',
  },
  entrepreneur: {
    id: 'entrepreneur',
    label: 'Entrepreneur',
    tagline: 'MSME schemes, incubation grants & venture support',
    description:
      'Access enterprise credit schemes, state incubation programs, regulatory readiness learning, and advisory tenders.',
    welcomeHeading: 'Unlock institutional support for your enterprise',
    welcomeSubtext:
      'Discover seed grants, MSME credit guarantees, and sector-specific commercialization pathways.',
    recommendedCategories: ['contract', 'freelance', 'part_time', 'remote'],
    priorityModules: [
      { label: 'Entrepreneurship Schemes', to: '/app/schemes', description: 'Incubation, credit & MSME aid' },
      { label: 'Business Readiness Courses', to: '/app/learning', description: 'Compliance, GST & unit economics' },
      { label: 'Advisory & Contract Calls', to: '/app/opportunities', description: 'Pilot projects & tenders' },
    ],
    quickActions: [
      { label: 'View Entrepreneurship Support', to: '/app/schemes' },
      { label: 'Explore Compliance Learning', to: '/app/learning' },
      { label: 'Track Grant Deadlines', to: '/app/applications' },
    ],
    insightFocus: 'Venture grant windows & compliance capability gaps',
  },
  career_returner: {
    id: 'career_returner',
    label: 'Career Returner',
    tagline: 'Returnships, flexible re-entry & confidence rebuilds',
    description:
      'Step back into the workforce through structured returnships, flexible schedules, and refresher certifications.',
    welcomeHeading: 'Re-enter the workforce on structured, supportive terms',
    welcomeSubtext:
      'Focus on returnship cohorts, hybrid/remote flexibility, and rapid skill refreshers that value prior experience.',
    recommendedCategories: ['returnship', 'remote', 'part_time', 'full_time'],
    priorityModules: [
      { label: 'Returnship Cohorts', to: '/app/opportunities', description: 'Supportive re-entry programs' },
      { label: 'Skill Refresher Tracks', to: '/app/learning', description: 'Bridge break-period tool updates' },
      { label: 'Re-entry Pathway Guide', to: '/app/career', description: 'Map strengths to current demand' },
    ],
    quickActions: [
      { label: 'Browse Returnships', to: '/app/opportunities?category=returnship' },
      { label: 'Find Flexible / Remote Roles', to: '/app/opportunities?workMode=remote' },
      { label: 'Start Refresher Learning', to: '/app/learning' },
    ],
    insightFocus: 'Returnship cohorts & modern tooling refresher progress',
  },
};

export const USER_MODE_LIST: ModeConfig[] = Object.values(MODE_CONFIGS);
