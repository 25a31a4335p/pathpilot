import { z } from 'zod';

export const adminOpportunitySchema = z.object({
  title: z.string().min(5, 'Title is required'),
  organization: z.string().min(2, 'Organization name is required'),
  category: z.enum([
    'full_time',
    'part_time',
    'internship',
    'apprenticeship',
    'govt_recruitment',
    'psu',
    'freelance',
    'gig',
    'contract',
    'remote',
    'graduate_trainee',
    'returnship',
  ]),
  sector: z.string().min(2, 'Sector is required'),
  state: z.string().min(2, 'State is required'),
  district: z.string().min(2, 'District is required'),
  city: z.string().min(2, 'City is required'),
  workMode: z.enum(['onsite', 'hybrid', 'remote', 'field']),
  compensationLabel: z.string().min(3, 'Compensation label is required'),
  deadline: z.string().min(8, 'Deadline date is required'),
  sourceName: z.string().min(3, 'Source name is required'),
  summary: z.string().min(15, 'Summary must be at least 15 characters'),
});

export type AdminOpportunityFormValues = z.infer<typeof adminOpportunitySchema>;
