export type UserMode =
  | 'student'
  | 'job_seeker'
  | 'employee'
  | 'freelancer'
  | 'skilled_worker'
  | 'citizen'
  | 'entrepreneur'
  | 'career_returner';

export type AccountRole = 'user' | 'admin';

export type QualificationLevel =
  | '10th_pass'
  | '12th_pass'
  | 'iti_diploma'
  | 'graduate'
  | 'postgraduate'
  | 'doctorate'
  | 'vocational_certified';

export interface EducationEntry {
  id: string;
  level: QualificationLevel;
  degreeOrCourse: string;
  institution: string;
  fieldOfStudy: string;
  completionYear: string;
  scoreOrGrade?: string;
}

export interface ExperienceEntry {
  id: string;
  title: string;
  organization: string;
  sector: string;
  startYear: string;
  endYear: string;
  isCurrent: boolean;
  summary: string;
}

export interface CertificationEntry {
  id: string;
  name: string;
  issuer: string;
  credentialYear: string;
  status: 'completed' | 'in_progress' | 'planned';
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  headline: string;
  mode: UserMode;
  role: AccountRole;
  onboardingCompleted: boolean;
  highestQualification: QualificationLevel;
  yearsOfExperience: number;
  careerBreakYears?: number;
  state: string;
  district: string;
  city: string;
  preferredLocations: string[];
  preferredSectors: string[];
  skills: string[];
  languages: string[];
  education: EducationEntry[];
  experience: ExperienceEntry[];
  certifications: CertificationEntry[];
  resumeFileName?: string;
  resumeUpdatedAt?: string;
  resumeSummary?: string;
  updatedAt: string;
}

export interface AuthSession {
  user: UserProfile;
  isAuthenticated: boolean;
  authProvider: 'mock' | 'api';
}

export interface AccessibilityPreferences {
  largeText: boolean;
  highContrast: boolean;
  reducedMotion: boolean;
  preferredLanguage: 'en' | 'hi' | 'ta' | 'te' | 'mr' | 'bn';
}

export interface PrivacyPreferences {
  profileDiscoverable: boolean;
  showSavedActivityInInsights: boolean;
  allowModeBasedRecommendations: boolean;
}

export interface NotificationPreferences {
  deadlineReminders: boolean;
  eligibilityAlerts: boolean;
  schemeUpdates: boolean;
  weeklyDigest: boolean;
}

export interface UserSettings {
  accessibility: AccessibilityPreferences;
  privacy: PrivacyPreferences;
  notifications: NotificationPreferences;
}
