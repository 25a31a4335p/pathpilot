import { Router } from 'express';
import { z } from 'zod';
import { optionalAuth, requireAuth } from '../../middleware/auth.js';
import { validateBody, validateQuery } from '../../middleware/validate.js';
import { NotFoundError } from '../../utils/errors.js';
import { evaluateOpportunityFit } from '../matching/eligibilityEngine.js';
import type { BackendRepository, OpportunityQueryParams } from '../store/repository.js';

const querySchema = z.object({
  query: z.string().optional(),
  category: z
    .enum([
      'all',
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
    ])
    .optional(),
  sector: z.string().optional(),
  subSector: z.string().optional(),
  jobRole: z.string().optional(),
  employerName: z.string().optional(),
  orgType: z.string().optional(),
  companySize: z.string().optional(),
  state: z.string().optional(),
  district: z.string().optional(),
  city: z.string().optional(),
  qualification: z
    .enum([
      'all',
      '10th_pass',
      '12th_pass',
      'iti_diploma',
      'graduate',
      'postgraduate',
      'doctorate',
      'vocational_certified',
    ])
    .optional(),
  experienceBand: z.enum(['all', 'fresher', '1_3', '3_7', '7_plus']).optional(),
  skill: z.string().optional(),
  workMode: z.enum(['all', 'onsite', 'hybrid', 'remote', 'field']).optional(),
  minMonthlyINR: z.coerce.number().min(0).optional(),
  deadlineWithinDays: z
    .union([z.literal('all'), z.coerce.number().int().positive()])
    .optional(),
  sortBy: z
    .enum(['relevance', 'deadline_soonest', 'compensation_desc', 'newest'])
    .optional(),
});

const reportSchema = z.object({
  reason: z.enum([
    'Outdated deadline',
    'Misleading compensation',
    'Unverified source',
    'Duplicate listing',
  ]),
  details: z.string().trim().min(10).max(500),
});

export function createOpportunitiesRouter(repo: BackendRepository): Router {
  const router = Router();

  router.get('/', optionalAuth, validateQuery(querySchema), async (req, res) => {
    const filters = res.locals.validatedQuery as OpportunityQueryParams;
    const items = await repo.listOpportunities(filters);

    if ((filters.sortBy === undefined || filters.sortBy === 'relevance') && req.auth) {
      const user = await repo.findUserById(req.auth.sub);
      if (user) {
        items.sort(
          (a, b) =>
            evaluateOpportunityFit(b, user.profile).relevanceScore -
            evaluateOpportunityFit(a, user.profile).relevanceScore,
        );
      }
    }

    res.json(items);
  });

  router.get('/:id', optionalAuth, async (req, res) => {
    const item = await repo.getOpportunityById(req.params.id);
    if (!item) throw new NotFoundError('Opportunity not found');
    res.json(item);
  });

  router.get('/:id/fit', optionalAuth, async (req, res) => {
    const item = await repo.getOpportunityById(req.params.id);
    if (!item) throw new NotFoundError('Opportunity not found');
    const user = req.auth ? await repo.findUserById(req.auth.sub) : null;
    res.json(evaluateOpportunityFit(item, user?.profile || null));
  });

  router.post('/:id/report', requireAuth, validateBody(reportSchema), async (req, res) => {
    const { reason, details } = req.body as z.infer<typeof reportSchema>;
    await repo.createReport({
      opportunityId: req.params.id,
      reason,
      details,
      reportedById: req.auth!.sub,
      reportedByEmail: req.auth!.email,
    });
    res.status(201).json({ message: 'Report submitted to moderation queue' });
  });

  return router;
}
