import { Router } from 'express';
import { z } from 'zod';
import { validateQuery } from '../../middleware/validate.js';
import { NotFoundError } from '../../utils/errors.js';
import type { BackendRepository, EmployerQueryParams, JobRoleQueryParams } from '../store/repository.js';

const roleQuerySchema = z.object({
  q: z.string().optional(),
  industry: z.string().optional(),
  subSector: z.string().optional(),
  experienceLevel: z.string().optional(),
  qualification: z.string().optional(),
  employmentType: z.string().optional(),
  mode: z
    .enum([
      'student',
      'job_seeker',
      'employee',
      'freelancer',
      'skilled_worker',
      'citizen',
      'entrepreneur',
      'career_returner',
    ])
    .optional(),
});

const employerQuerySchema = z.object({
  q: z.string().optional(),
  industry: z.string().optional(),
  orgType: z.string().optional(),
  companySize: z.string().optional(),
  state: z.string().optional(),
  verificationTier: z.string().optional(),
});

export function createTaxonomyAndEmployerRouters(repo: BackendRepository) {
  const taxonomyRouter = Router();
  const employersRouter = Router();

  taxonomyRouter.get('/industries', async (_req, res) => {
    const industries = await repo.listIndustries();
    res.json(industries);
  });

  taxonomyRouter.get('/roles', validateQuery(roleQuerySchema), async (_req, res) => {
    const params = res.locals.validatedQuery as JobRoleQueryParams;
    const roles = await repo.listJobRoles(params);
    res.json(roles);
  });

  taxonomyRouter.get('/roles/:slugOrId', async (req, res) => {
    const role = await repo.getJobRoleBySlugOrId(req.params.slugOrId);
    if (!role) {
      throw new NotFoundError('Job role not found in PathPilot taxonomy');
    }
    const matchingOpportunities = await repo.listOpportunities({ jobRole: role.standardTitle });
    res.json({ role, matchingOpportunities });
  });

  employersRouter.get('/', validateQuery(employerQuerySchema), async (_req, res) => {
    const params = res.locals.validatedQuery as EmployerQueryParams;
    const employers = await repo.listEmployers(params);
    res.json(employers);
  });

  employersRouter.get('/:id', async (req, res) => {
    const result = await repo.getEmployerById(req.params.id);
    if (!result) {
      throw new NotFoundError('Employer organization not found');
    }
    res.json(result);
  });

  return { taxonomyRouter, employersRouter };
}
