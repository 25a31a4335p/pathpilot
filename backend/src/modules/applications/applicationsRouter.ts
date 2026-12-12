import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../../middleware/auth.js';
import { validateBody } from '../../middleware/validate.js';
import { NotFoundError } from '../../utils/errors.js';
import type { BackendRepository } from '../store/repository.js';

const updateApplicationSchema = z.object({
  status: z.enum([
    'saved',
    'preparing',
    'applied',
    'shortlisted',
    'interview_scheduled',
    'offer_received',
    'closed',
  ]),
  notes: z.string().max(1000).default(''),
  reminderDate: z.string().optional(),
  reminderText: z.string().max(180).optional(),
});

export function createApplicationsRouter(repo: BackendRepository): Router {
  const router = Router();

  router.get('/', requireAuth, async (req, res) => {
    const list = await repo.listApplications(req.auth!.sub);
    res.json(list);
  });

  router.post('/save/:opportunityId', requireAuth, async (req, res) => {
    const result = await repo.toggleSaveOpportunity(req.auth!.sub, req.params.opportunityId);
    res.json(result);
  });

  router.post('/:opportunityId/apply', requireAuth, async (req, res) => {
    const items = await repo.markAppliedOrCreate(req.auth!.sub, req.params.opportunityId);
    res.json(items);
  });

  router.patch('/:id', requireAuth, validateBody(updateApplicationSchema), async (req, res) => {
    const updated = await repo.updateApplication(
      req.auth!.sub,
      req.params.id,
      req.body as z.infer<typeof updateApplicationSchema>,
    );
    if (!updated) {
      throw new NotFoundError('Application record not found for current user');
    }
    res.json(updated);
  });

  router.delete('/:id', requireAuth, async (req, res) => {
    const deleted = await repo.removeApplication(req.auth!.sub, req.params.id);
    if (!deleted) {
      throw new NotFoundError('Application record not found for current user');
    }
    const remaining = await repo.listApplications(req.auth!.sub);
    res.json(remaining);
  });

  return router;
}
