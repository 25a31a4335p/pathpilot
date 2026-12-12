import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../../middleware/auth.js';
import { validateBody } from '../../middleware/validate.js';
import type { BackendRepository } from '../store/repository.js';

const qualificationEnum = z.enum([
  '10th_pass',
  '12th_pass',
  'iti_diploma',
  'graduate',
  'postgraduate',
  'doctorate',
  'vocational_certified',
]);

const userModeEnum = z.enum([
  'student',
  'job_seeker',
  'employee',
  'freelancer',
  'skilled_worker',
  'citizen',
  'entrepreneur',
  'career_returner',
]);

const profilePatchSchema = z.object({
  fullName: z.string().trim().min(2).max(80).optional(),
  phone: z
    .string()
    .trim()
    .refine((v) => !v || /^[6-9]\d{9}$/.test(v), 'Invalid Indian mobile number')
    .optional(),
  headline: z.string().trim().min(4).max(120).optional(),
  mode: userModeEnum.optional(),
  onboardingCompleted: z.boolean().optional(),
  highestQualification: qualificationEnum.optional(),
  yearsOfExperience: z.coerce.number().int().min(0).max(50).optional(),
  careerBreakYears: z.coerce.number().int().min(0).max(30).optional(),
  state: z.string().trim().min(2).optional(),
  district: z.string().trim().min(2).optional(),
  city: z.string().trim().min(2).optional(),
  preferredLocations: z.array(z.string()).optional(),
  preferredSectors: z.array(z.string()).optional(),
  skills: z.array(z.string()).optional(),
  languages: z.array(z.string()).optional(),
  education: z
    .array(
      z.object({
        id: z.string(),
        level: qualificationEnum,
        degreeOrCourse: z.string(),
        institution: z.string(),
        fieldOfStudy: z.string(),
        completionYear: z.string(),
        scoreOrGrade: z.string().optional(),
      }),
    )
    .optional(),
  experience: z
    .array(
      z.object({
        id: z.string(),
        title: z.string(),
        organization: z.string(),
        sector: z.string(),
        startYear: z.string(),
        endYear: z.string(),
        isCurrent: z.boolean(),
        summary: z.string(),
      }),
    )
    .optional(),
  certifications: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        issuer: z.string(),
        credentialYear: z.string(),
        status: z.enum(['completed', 'in_progress', 'planned']),
      }),
    )
    .optional(),
  resumeSummary: z.string().max(600).optional(),
});

export function createProfileRouter(repo: BackendRepository): Router {
  const router = Router();

  router.get('/', requireAuth, async (req, res) => {
    const user = await repo.findUserById(req.auth!.sub);
    if (!user) {
      res.status(404).json({ code: 'NOT_FOUND', message: 'Profile not found' });
      return;
    }
    res.json(user.profile);
  });

  router.patch('/', requireAuth, validateBody(profilePatchSchema), async (req, res) => {
    const updated = await repo.updateProfile(
      req.auth!.sub,
      req.body as z.infer<typeof profilePatchSchema>,
    );
    res.json(updated);
  });

  router.put(
    '/mode',
    requireAuth,
    validateBody(z.object({ mode: userModeEnum })),
    async (req, res) => {
      const { mode } = req.body as { mode: z.infer<typeof userModeEnum> };
      const updated = await repo.updateProfile(req.auth!.sub, { mode });
      res.json(updated);
    },
  );

  return router;
}
