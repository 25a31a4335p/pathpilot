import { z } from 'zod';

export const qualificationEnum = z.enum([
  '10th_pass',
  '12th_pass',
  'iti_diploma',
  'graduate',
  'postgraduate',
  'doctorate',
  'vocational_certified',
]);

export const profileBasicSchema = z.object({
  fullName: z.string().min(2, 'Full name is required').max(80),
  headline: z.string().min(4, 'Add a short professional headline').max(120),
  phone: z
    .string()
    .optional()
    .refine((val) => !val || /^[6-9]\d{9}$/.test(val.trim()), {
      message: 'Enter a valid 10-digit Indian mobile number or leave blank',
    }),
  highestQualification: qualificationEnum,
  yearsOfExperience: z.coerce.number().min(0, 'Cannot be negative').max(50, 'Max 50 years'),
  careerBreakYears: z.coerce.number().min(0).max(30).optional(),
  state: z.string().min(2, 'Select a state or UT'),
  district: z.string().min(2, 'Select or enter district'),
  city: z.string().min(2, 'Enter city or town'),
  resumeSummary: z.string().max(600, 'Keep summary under 600 characters').optional(),
});

export const onboardingProfileSchema = z.object({
  highestQualification: qualificationEnum,
  yearsOfExperience: z.coerce.number().min(0).max(50),
  state: z.string().min(2, 'Select your state or UT'),
  district: z.string().min(2, 'Enter your district'),
  city: z.string().min(2, 'Enter your city or town'),
  headline: z.string().min(4, 'Add a short headline describing your goal').max(120),
});

export type ProfileBasicFormValues = z.infer<typeof profileBasicSchema>;
export type OnboardingProfileFormValues = z.infer<typeof onboardingProfileSchema>;
