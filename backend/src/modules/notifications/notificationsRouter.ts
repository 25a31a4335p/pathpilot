import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../../middleware/auth.js';
import { validateBody } from '../../middleware/validate.js';
import type { BackendRepository } from '../store/repository.js';

const settingsSchema = z.object({
  accessibility: z.object({
    largeText: z.boolean(),
    highContrast: z.boolean(),
    reducedMotion: z.boolean(),
    preferredLanguage: z.enum(['en', 'hi', 'ta', 'te', 'mr', 'bn']),
  }),
  privacy: z.object({
    profileDiscoverable: z.boolean(),
    showSavedActivityInInsights: z.boolean(),
    allowModeBasedRecommendations: z.boolean(),
  }),
  notifications: z.object({
    deadlineReminders: z.boolean(),
    eligibilityAlerts: z.boolean(),
    schemeUpdates: z.boolean(),
    weeklyDigest: z.boolean(),
  }),
});

export function createUserStateRouters(repo: BackendRepository) {
  const notificationsRouter = Router();
  const settingsRouter = Router();

  notificationsRouter.get('/', requireAuth, async (req, res) => {
    const items = await repo.listNotifications(req.auth!.sub);
    res.json(items);
  });

  notificationsRouter.post('/read-all', requireAuth, async (req, res) => {
    const items = await repo.markAllNotificationsRead(req.auth!.sub);
    res.json(items);
  });

  settingsRouter.get('/', requireAuth, async (req, res) => {
    const settings = await repo.getSettings(req.auth!.sub);
    res.json(settings);
  });

  settingsRouter.put('/', requireAuth, validateBody(settingsSchema), async (req, res) => {
    const prev = await repo.getSettings(req.auth!.sub);
    const next = req.body as z.infer<typeof settingsSchema>;
    const saved = await repo.updateSettings(req.auth!.sub, next);
    if (prev.privacy.profileDiscoverable !== next.privacy.profileDiscoverable) {
      await repo.recordConsent(
        req.auth!.sub,
        'profile_discoverable',
        next.privacy.profileDiscoverable,
        req.ip,
      );
    }
    res.json(saved);
  });

  return { notificationsRouter, settingsRouter };
}
