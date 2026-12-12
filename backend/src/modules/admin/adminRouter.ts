import { Router } from 'express';
import { z } from 'zod';
import { requireAdmin, requireAuth } from '../../middleware/auth.js';
import { validateBody } from '../../middleware/validate.js';
import { NotFoundError } from '../../utils/errors.js';
import type { BackendRepository } from '../store/repository.js';

const createOpportunitySchema = z.object({
  title: z.string().trim().min(5),
  organization: z.string().trim().min(2),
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
  sector: z.string().trim().min(2),
  state: z.string().trim().min(2),
  district: z.string().trim().min(2),
  city: z.string().trim().min(2),
  workMode: z.enum(['onsite', 'hybrid', 'remote', 'field']),
  compensationLabel: z.string().trim().min(3),
  deadline: z.string().trim().min(8),
  sourceName: z.string().trim().min(3),
  summary: z.string().trim().min(15),
  sourceUrl: z.string().url().optional(),
});

const verificationPatchSchema = z.object({
  status: z.enum(['demo_sample', 'source_linked', 'pending_review', 'flagged']),
});

const reportPatchSchema = z.object({
  resolution: z.enum(['resolved_removed', 'dismissed']),
});

export function createAdminRouter(repo: BackendRepository): Router {
  const router = Router();
  router.use(requireAuth, requireAdmin);

  router.get('/snapshot', async (_req, res) => {
    const snap = await repo.getAdminSnapshot();
    res.json(snap);
  });

  router.post('/opportunities', validateBody(createOpportunitySchema), async (req, res) => {
    const created = await repo.createOpportunity(
      req.auth!.email,
      req.body as z.infer<typeof createOpportunitySchema>,
    );
    res.status(201).json(created);
  });

  router.post('/opportunities/:id/toggle', async (req, res) => {
    const updated = await repo.toggleOpportunityStatus(req.auth!.email, req.params.id);
    if (!updated) throw new NotFoundError('Opportunity not found');
    res.json(updated);
  });

  router.patch('/verification/:id', validateBody(verificationPatchSchema), async (req, res) => {
    const { status } = req.body as z.infer<typeof verificationPatchSchema>;
    await repo.updateVerificationStatus(req.auth!.email, req.params.id, status);
    res.status(204).send();
  });

  router.patch('/reports/:id', validateBody(reportPatchSchema), async (req, res) => {
    const { resolution } = req.body as z.infer<typeof reportPatchSchema>;
    await repo.resolveReport(req.auth!.email, req.params.id, resolution);
    res.status(204).send();
  });

  router.post('/sources/:id/toggle', async (req, res) => {
    await repo.toggleSourceStatus(req.auth!.email, req.params.id);
    res.status(204).send();
  });

  router.post('/users/:id/toggle', async (req, res) => {
    await repo.toggleUserStatus(req.auth!.email, req.params.id);
    res.status(204).send();
  });

  return router;
}
