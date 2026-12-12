import type { OpportunityCategory, VerificationStatus } from './opportunity';

export interface AdminOrganization {
  id: string;
  name: string;
  sector: string;
  state: string;
  orgType: 'Public Sector' | 'Private Employer' | 'Skill Council' | 'Academic / Research' | 'MSME / Startup';
  verificationTier: 'verified_partner' | 'standard_review' | 'pending';
  activeListingsCount: number;
}

export interface AdminSourceRecord {
  id: string;
  name: string;
  domain: string;
  feedType: 'Manual Curation' | 'Partner Portal' | 'Public Notice Index';
  cadence: string;
  lastCheckedAt: string;
  trustScore: number;
  status: 'active' | 'paused';
}

export interface VerificationQueueItem {
  id: string;
  opportunityId: string;
  title: string;
  organization: string;
  category: OpportunityCategory;
  submittedBy: string;
  submittedAt: string;
  sourceName: string;
  status: VerificationStatus;
  reviewerNote?: string;
}

export interface ReportedListing {
  id: string;
  opportunityId: string;
  opportunityTitle: string;
  reason: 'Outdated deadline' | 'Misleading compensation' | 'Unverified source' | 'Duplicate listing';
  reportedBy: string;
  reportedAt: string;
  details: string;
  resolutionStatus: 'open' | 'resolved_removed' | 'dismissed';
}

export interface AdminUserSummary {
  id: string;
  fullName: string;
  email: string;
  mode: string;
  role: 'user' | 'admin';
  state: string;
  status: 'active' | 'suspended';
  joinedAt: string;
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  action: string;
  targetType: 'opportunity' | 'organization' | 'source' | 'user' | 'report';
  targetLabel: string;
  timestamp: string;
  outcome: 'success' | 'rejected';
}
