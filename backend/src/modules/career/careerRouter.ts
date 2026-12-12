import { Router } from 'express';
import { getCareerAdvisor } from '../../integrations/ai/careerAdvisor.js';
import { requireAuth } from '../../middleware/auth.js';
import type { BackendRepository } from '../store/repository.js';

export function createCareerDomainRouters(repo: BackendRepository) {
  const careerRouter = Router();
  const schemesRouter = Router();
  const scholarshipsRouter = Router();
  const learningRouter = Router();
  const referenceRouter = Router();

  careerRouter.get('/pathways', async (_req, res) => {
    const pathways = await repo.listCareerPathways();
    res.json(pathways);
  });

  careerRouter.get('/recommendations', requireAuth, async (req, res) => {
    const user = await repo.findUserById(req.auth!.sub);
    const pathways = await repo.listCareerPathways();
    if (!user) {
      res.status(404).json({ code: 'NOT_FOUND', message: 'User not found' });
      return;
    }
    const advisor = getCareerAdvisor();
    const guidance = await advisor.recommendPathways(user.profile, pathways);
    res.json(guidance);
  });

  schemesRouter.get('/', async (req, res) => {
    const all = await repo.listSchemes();
    const kind = typeof req.query.kind === 'string' ? req.query.kind : undefined;
    const level = typeof req.query.level === 'string' ? req.query.level : undefined;
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const filtered = all.filter((s) => {
      if (kind && kind !== 'all' && s.kind !== kind) return false;
      if (level && level !== 'all' && s.level !== level) return false;
      if (
        q &&
        !s.title.toLowerCase().includes(q) &&
        !s.ministryOrBody.toLowerCase().includes(q) &&
        !s.benefitsSummary.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
    res.json(filtered);
  });

  scholarshipsRouter.get('/', async (_req, res) => {
    const items = await repo.listScholarships();
    res.json(items);
  });

  learningRouter.get('/courses', async (req, res) => {
    const all = await repo.listCourses();
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    res.json(
      category && category !== 'all' ? all.filter((c) => c.skillCategory === category) : all,
    );
  });

  learningRouter.get('/enrollments', requireAuth, async (req, res) => {
    const ids = await repo.getEnrolledCourseIds(req.auth!.sub);
    res.json(ids);
  });

  learningRouter.post('/enrollments/:courseId', requireAuth, async (req, res) => {
    const ids = await repo.toggleCourseEnrollment(req.auth!.sub, req.params.courseId);
    res.json(ids);
  });

  referenceRouter.get('/geo', async (_req, res) => {
    res.json(await repo.listStatesAndDistricts());
  });
  referenceRouter.get('/sectors', async (_req, res) => {
    res.json(await repo.listSectors());
  });
  referenceRouter.get('/skills', async (_req, res) => {
    res.json(await repo.listSkills());
  });

  return { careerRouter, schemesRouter, scholarshipsRouter, learningRouter, referenceRouter };
}
