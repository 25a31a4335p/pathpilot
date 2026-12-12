import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env.js';
import { openApiSpec } from './config/openapi.js';
import { verifyCsrfForMutations } from './middleware/auth.js';
import { errorHandler } from './middleware/errorHandler.js';
import { apiRateLimiter } from './middleware/rateLimit.js';
import { createAdminRouter } from './modules/admin/adminRouter.js';
import { createApplicationsRouter } from './modules/applications/applicationsRouter.js';
import { createAuthRouter } from './modules/auth/authRouter.js';
import { createCareerDomainRouters } from './modules/career/careerRouter.js';
import { createUserStateRouters } from './modules/notifications/notificationsRouter.js';
import { createOpportunitiesRouter } from './modules/opportunities/opportunitiesRouter.js';
import { createProfileRouter } from './modules/profiles/profileRouter.js';
import { createResumeRouter } from './modules/resumes/resumeRouter.js';
import type { BackendRepository } from './modules/store/repository.js';
import { createTaxonomyAndEmployerRouters } from './modules/taxonomy/taxonomyRouter.js';
import { logger } from './utils/logger.js';

export function createApp(repo: BackendRepository) {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );

  app.use(
    cors({
      origin(origin, callback) {
        const isDevLocalhost =
          env.NODE_ENV === 'development' &&
          Boolean(origin && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin));
        if (!origin || env.allowedOriginsList.includes(origin) || isDevLocalhost) {
          callback(null, true);
          return;
        }
        callback(new Error('Not allowed by CORS'));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
      exposedHeaders: ['X-CSRF-Token'],
    }),
  );

  if (env.NODE_ENV !== 'test') {
    app.use(pinoHttp({ logger }));
  }

  app.use(cookieParser());
  app.use(express.json({ limit: '1mb' }));
  app.use(apiRateLimiter);
  app.use(verifyCsrfForMutations);

  app.get(['/health', '/api/v1/health'], (_req, res) => {
    res.json({ status: 'ok', service: env.APP_NAME, timestamp: new Date().toISOString() });
  });

  app.get('/api/v1/openapi.json', (_req, res) => {
    res.json(openApiSpec);
  });
  app.use(['/docs', '/api/v1/docs'], swaggerUi.serve, swaggerUi.setup(openApiSpec));

  const { careerRouter, schemesRouter, scholarshipsRouter, learningRouter, referenceRouter } =
    createCareerDomainRouters(repo);
  const { notificationsRouter, settingsRouter } = createUserStateRouters(repo);
  const { taxonomyRouter, employersRouter } = createTaxonomyAndEmployerRouters(repo);

  app.use('/api/v1/auth', createAuthRouter(repo));
  app.use('/api/v1/profile', createProfileRouter(repo));
  app.use('/api/v1/resumes', createResumeRouter(repo));
  app.use('/api/v1/opportunities', createOpportunitiesRouter(repo));
  app.use('/api/v1/applications', createApplicationsRouter(repo));
  app.use('/api/v1/taxonomy', taxonomyRouter);
  app.use('/api/v1/employers', employersRouter);
  app.use('/api/v1/career', careerRouter);
  app.use('/api/v1/schemes', schemesRouter);
  app.use('/api/v1/scholarships', scholarshipsRouter);
  app.use('/api/v1/learning', learningRouter);
  app.use('/api/v1/reference', referenceRouter);
  app.use('/api/v1/notifications', notificationsRouter);
  app.use('/api/v1/settings', settingsRouter);
  app.use('/api/v1/admin', createAdminRouter(repo));

  app.use((_req, res) => {
    res.status(404).json({ code: 'NOT_FOUND', message: 'API endpoint not found' });
  });

  app.use(errorHandler);

  return app;
}
