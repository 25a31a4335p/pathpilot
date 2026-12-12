import {
  MOCK_ADMIN_ORGS,
  MOCK_ADMIN_SOURCES,
  MOCK_ADMIN_USERS,
  MOCK_AUDIT_LOGS,
  MOCK_OPPORTUNITIES,
  MOCK_REPORTED_LISTINGS,
  MOCK_VERIFICATION_QUEUE,
} from '@/data';
import type {
  AdminOrganization,
  AdminSourceRecord,
  AdminUserSummary,
  AuditLogEntry,
  Opportunity,
  PlatformNotification,
  ReportedListing,
  TrackedApplication,
  UserProfile,
  UserSettings,
  VerificationQueueItem,
} from '@/types';
import { readStorage, writeStorage } from '@/utils/storage';

const STORAGE_KEY = 'pathpilot_demo_state_v1';

export interface DemoStoreState {
  sessionUserId: string | null;
  profiles: Record<string, UserProfile>;
  applicationsByUser: Record<string, TrackedApplication[]>;
  enrolledCourseIdsByUser: Record<string, string[]>;
  notificationsByUser: Record<string, PlatformNotification[]>;
  settingsByUser: Record<string, UserSettings>;
  opportunities: Opportunity[];
  organizations: AdminOrganization[];
  sources: AdminSourceRecord[];
  verificationQueue: VerificationQueueItem[];
  reportedListings: ReportedListing[];
  adminUsers: AdminUserSummary[];
  auditLogs: AuditLogEntry[];
}

export const DEFAULT_USER_PROFILE: UserProfile = {
  id: 'usr-demo-101',
  fullName: 'Aarav Kulkarni',
  email: 'aarav.demo@pathpilot.in',
  phone: '9820411290',
  headline: 'Operations & MIS Graduate exploring Analytics and Civic Programs',
  mode: 'job_seeker',
  role: 'user',
  onboardingCompleted: true,
  highestQualification: 'graduate',
  yearsOfExperience: 2,
  state: 'Maharashtra',
  district: 'Pune',
  city: 'Pune',
  preferredLocations: ['Maharashtra', 'Karnataka', 'Delhi NCR'],
  preferredSectors: ['Healthcare & Allied Sciences', 'Logistics & Supply Chain', 'BFSI & FinTech'],
  skills: ['Excel & MIS Reporting', 'Data Analysis', 'Project Coordination'],
  languages: ['English', 'Hindi', 'Marathi'],
  education: [
    {
      id: 'edu-1',
      level: 'graduate',
      degreeOrCourse: 'B.Com (Statistics & Operations)',
      institution: 'Savitribai Phule Pune University (Demo)',
      fieldOfStudy: 'Commerce & Quantitative Methods',
      completionYear: '2024',
      scoreOrGrade: '8.1 CGPA',
    },
  ],
  experience: [
    {
      id: 'exp-1',
      title: 'Junior MIS & Operations Coordinator',
      organization: 'Sahyadri Regional Distributors (Demo)',
      sector: 'Logistics & Supply Chain',
      startYear: '2024',
      endYear: 'Present',
      isCurrent: true,
      summary: 'Maintained daily dispatch reconciliation sheets and regional vendor SLA trackers.',
    },
  ],
  certifications: [
    {
      id: 'cert-1',
      name: 'Spreadsheet Automation & MIS Hygiene',
      issuer: 'CivicData Academy (Demo)',
      credentialYear: '2025',
      status: 'completed',
    },
  ],
  resumeFileName: 'Aarav_Kulkarni_Operations_Demo.pdf',
  resumeUpdatedAt: '2026-12-01',
  resumeSummary:
    'Quantitative commerce graduate with 2 years of regional MIS reporting, dispatch coordination, and vendor SLA tracking.',
  updatedAt: '2026-12-09',
};

export const DEFAULT_ADMIN_PROFILE: UserProfile = {
  ...DEFAULT_USER_PROFILE,
  id: 'usr-admin-001',
  fullName: 'Kavita Deshmukh (Demo Admin)',
  email: 'admin@pathpilot.in',
  headline: 'Platform Operations & Verification Administrator (Demo)',
  mode: 'employee',
  role: 'admin',
  state: 'Karnataka',
  district: 'Bengaluru Urban',
  city: 'Bengaluru',
};

export const DEFAULT_SETTINGS: UserSettings = {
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

const INITIAL_APPLICATIONS: TrackedApplication[] = [
  {
    id: 'app-01',
    opportunityId: 'opp-demo-002',
    opportunityTitle: 'Public Health Data & MIS Analyst (Demo)',
    organization: 'State Health Systems Resource Cell (Demo)',
    categoryLabel: 'Contract Work',
    deadline: '2027-01-18',
    status: 'preparing',
    notes: 'Tailoring MIS reconciliation examples for primary care dataset prompt.',
    reminderDate: '2027-01-10',
    reminderText: 'Submit updated resume & MIS sample workbook',
    updatedAt: '2026-12-10',
  },
  {
    id: 'app-02',
    opportunityId: 'opp-demo-013',
    opportunityTitle: 'Remote Customer Onboarding & Operations Specialist (Demo)',
    organization: 'SetuPay Merchant Solutions',
    categoryLabel: 'Remote Work',
    deadline: '2027-01-20',
    status: 'saved',
    notes: 'Check KYC operations skill alignment before applying.',
    updatedAt: '2026-12-09',
  },
];

const INITIAL_NOTIFICATIONS: PlatformNotification[] = [
  {
    id: 'notif-01',
    title: 'Upcoming Demo Deadline: Public Health Data & MIS Analyst',
    body: 'Application window closes on 18 Jan 2027. Your profile meets all core eligibility rules.',
    category: 'deadline',
    createdAt: '2026-12-11T08:30:00Z',
    read: false,
    actionRoute: '/app/applications',
  },
  {
    id: 'notif-02',
    title: 'Skill-Gap Insight Ready',
    body: 'Adding Python fundamentals boosts your relevance across 4 public-sector data roles.',
    category: 'eligibility',
    createdAt: '2026-12-10T14:15:00Z',
    read: false,
    actionRoute: '/app/career',
  },
  {
    id: 'notif-03',
    title: 'Demonstration Dataset Notice',
    body: 'PathPilot is currently running in Demo Mode. Listings and schemes are sample records.',
    category: 'system',
    createdAt: '2026-12-09T09:00:00Z',
    read: true,
    actionRoute: '/app/opportunities',
  },
];

function createInitialStore(): DemoStoreState {
  return {
    sessionUserId: null,
    profiles: {
      [DEFAULT_USER_PROFILE.id]: DEFAULT_USER_PROFILE,
      [DEFAULT_ADMIN_PROFILE.id]: DEFAULT_ADMIN_PROFILE,
    },
    applicationsByUser: {
      [DEFAULT_USER_PROFILE.id]: INITIAL_APPLICATIONS,
      [DEFAULT_ADMIN_PROFILE.id]: [],
    },
    enrolledCourseIdsByUser: {
      [DEFAULT_USER_PROFILE.id]: ['crs-002'],
      [DEFAULT_ADMIN_PROFILE.id]: [],
    },
    notificationsByUser: {
      [DEFAULT_USER_PROFILE.id]: INITIAL_NOTIFICATIONS,
      [DEFAULT_ADMIN_PROFILE.id]: [INITIAL_NOTIFICATIONS[2]],
    },
    settingsByUser: {
      [DEFAULT_USER_PROFILE.id]: DEFAULT_SETTINGS,
      [DEFAULT_ADMIN_PROFILE.id]: DEFAULT_SETTINGS,
    },
    opportunities: MOCK_OPPORTUNITIES,
    organizations: MOCK_ADMIN_ORGS,
    sources: MOCK_ADMIN_SOURCES,
    verificationQueue: MOCK_VERIFICATION_QUEUE,
    reportedListings: MOCK_REPORTED_LISTINGS,
    adminUsers: MOCK_ADMIN_USERS,
    auditLogs: MOCK_AUDIT_LOGS,
  };
}

export function getDemoStore(): DemoStoreState {
  const existing = readStorage<DemoStoreState | null>(STORAGE_KEY, null);
  if (existing && existing.profiles && existing.opportunities) {
    return existing;
  }
  const initial = createInitialStore();
  writeStorage(STORAGE_KEY, initial);
  return initial;
}

export function updateDemoStore(updater: (prev: DemoStoreState) => DemoStoreState): DemoStoreState {
  const prev = getDemoStore();
  const next = updater(prev);
  writeStorage(STORAGE_KEY, next);
  return next;
}
