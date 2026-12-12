import { z } from 'zod';

export const applicationUpdateSchema = z.object({
  status: z.enum([
    'saved',
    'preparing',
    'applied',
    'shortlisted',
    'interview_scheduled',
    'offer_received',
    'closed',
  ]),
  notes: z.string().max(1000, 'Notes cannot exceed 1000 characters'),
  reminderDate: z.string().optional(),
  reminderText: z.string().max(180).optional(),
});

export const reportListingSchema = z.object({
  reason: z.enum([
    'Outdated deadline',
    'Misleading compensation',
    'Unverified source',
    'Duplicate listing',
  ]),
  details: z.string().min(10, 'Provide brief details (at least 10 characters)').max(500),
});

export type ApplicationUpdateFormValues = z.infer<typeof applicationUpdateSchema>;
export type ReportListingFormValues = z.infer<typeof reportListingSchema>;
