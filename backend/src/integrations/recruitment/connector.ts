import crypto from 'node:crypto';

export function computeOpportunityContentHash(input: {
  title: string;
  organizationName: string;
  category: string;
  deadline: string;
}): string {
  const normalized = [
    input.title.trim().toLowerCase(),
    input.organizationName.trim().toLowerCase(),
    input.category.trim().toLowerCase(),
    input.deadline.slice(0, 10),
  ].join('|');
  return crypto.createHash('sha256').update(normalized).digest('hex');
}
