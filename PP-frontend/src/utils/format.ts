import type {
  ApplicationStatus,
  OpportunityCategory,
  QualificationLevel,
  UserMode,
  WorkMode,
} from '@/types';

export const QUALIFICATION_LABELS: Record<QualificationLevel, string> = {
  '10th_pass': '10th Pass (Matriculation)',
  '12th_pass': '12th Pass (Senior Secondary)',
  iti_diploma: 'ITI / Polytechnic Diploma',
  graduate: 'Graduate (Bachelor Degree)',
  postgraduate: 'Postgraduate (Master Degree)',
  doctorate: 'Doctorate / PhD',
  vocational_certified: 'NSQF / Vocational Certified',
};

export const QUALIFICATION_RANK: Record<QualificationLevel, number> = {
  '10th_pass': 1,
  '12th_pass': 2,
  vocational_certified: 2,
  iti_diploma: 3,
  graduate: 4,
  postgraduate: 5,
  doctorate: 6,
};

export const CATEGORY_LABELS: Record<OpportunityCategory, string> = {
  full_time: 'Full-Time Job',
  part_time: 'Part-Time Job',
  internship: 'Internship',
  apprenticeship: 'Apprenticeship',
  govt_recruitment: 'Government Recruitment',
  psu: 'PSU Opportunity',
  freelance: 'Freelance Work',
  gig: 'Gig Opportunity',
  contract: 'Contract Work',
  remote: 'Remote Work',
  graduate_trainee: 'Graduate Trainee',
  returnship: 'Returnship',
};

export const WORK_MODE_LABELS: Record<WorkMode, string> = {
  onsite: 'On-site',
  hybrid: 'Hybrid',
  remote: 'Remote',
  field: 'Field / On-ground',
};

export const USER_MODE_LABELS: Record<UserMode, string> = {
  student: 'Student',
  job_seeker: 'Job Seeker',
  employee: 'Employee',
  freelancer: 'Freelancer',
  skilled_worker: 'Skilled Worker',
  citizen: 'Citizen',
  entrepreneur: 'Entrepreneur',
  career_returner: 'Career Returner',
};

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  saved: 'Saved',
  preparing: 'Preparing',
  applied: 'Applied',
  shortlisted: 'Shortlisted',
  interview_scheduled: 'Interview Scheduled',
  offer_received: 'Offer Received',
  closed: 'Closed',
};

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(isoDate: string): string {
  if (!isoDate) return 'Ongoing';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

export function daysUntil(isoDate: string): number {
  const target = new Date(isoDate);
  const now = new Date();
  const diff = target.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function calculateProfileCompletion(profile: {
  fullName?: string;
  headline?: string;
  state?: string;
  skills?: string[];
  preferredSectors?: string[];
  education?: unknown[];
  resumeFileName?: string;
}): number {
  let score = 0;
  if (profile.fullName && profile.fullName.trim().length > 1) score += 15;
  if (profile.headline && profile.headline.trim().length > 3) score += 15;
  if (profile.state) score += 15;
  if (profile.skills && profile.skills.length >= 2) score += 20;
  if (profile.preferredSectors && profile.preferredSectors.length >= 1) score += 15;
  if (profile.education && profile.education.length >= 1) score += 10;
  if (profile.resumeFileName) score += 10;
  return Math.min(100, score);
}
