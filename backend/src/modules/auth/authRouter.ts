import type { CookieOptions, Response } from 'express';
import { Router } from 'express';
import { z } from 'zod';
import { env } from '../../config/env.js';
import {
  ACCESS_COOKIE_NAME,
  CSRF_COOKIE_NAME,
  optionalAuth,
  REFRESH_COOKIE_NAME,
  requireAuth,
} from '../../middleware/auth.js';
import { authRateLimiter } from '../../middleware/rateLimit.js';
import { validateBody } from '../../middleware/validate.js';
import {
  generateOpaqueToken,
  hashPassword,
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyPassword,
  verifyRefreshToken,
} from '../../utils/crypto.js';
import { ForbiddenError, UnauthorizedError } from '../../utils/errors.js';
import { logger } from '../../utils/logger.js';
import type { BackendRepository } from '../store/repository.js';

const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(80),
  email: z.string().trim().email('Enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Include at least one uppercase letter')
    .regex(/[0-9]/, 'Include at least one number'),
});

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

const forgotSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
});

const resetSchema = z.object({
  token: z.string().trim().min(6, 'Verification token is required'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Include at least one uppercase letter')
    .regex(/[0-9]/, 'Include at least one number'),
});

function baseCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.COOKIE_SECURE,
    path: '/',
  };
}

function setSessionCookies(res: Response, accessToken: string, refreshToken: string): void {
  const base = baseCookieOptions();
  const csrfToken = generateOpaqueToken(16);
  res.cookie(ACCESS_COOKIE_NAME, accessToken, { ...base, maxAge: 15 * 60 * 1000 });
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    ...base,
    maxAge: env.JWT_REFRESH_EXPIRES_DAYS * 24 * 60 * 60 * 1000,
  });
  res.cookie(CSRF_COOKIE_NAME, csrfToken, {
    httpOnly: false,
    sameSite: 'lax',
    secure: env.COOKIE_SECURE,
    path: '/',
    maxAge: env.JWT_REFRESH_EXPIRES_DAYS * 24 * 60 * 60 * 1000,
  });
  res.setHeader('X-CSRF-Token', csrfToken);
}

function clearSessionCookies(res: Response): void {
  const base = baseCookieOptions();
  res.clearCookie(ACCESS_COOKIE_NAME, base);
  res.clearCookie(REFRESH_COOKIE_NAME, base);
  res.clearCookie(CSRF_COOKIE_NAME, { ...base, httpOnly: false });
}

export function createAuthRouter(repo: BackendRepository): Router {
  const router = Router();

  async function issueSessionTokens(
    user: { id: string; email: string; role: 'user' | 'admin' },
    familyId: string,
    userAgent?: string,
    ipAddress?: string,
  ) {
    const jti = generateOpaqueToken(16);
    const accessToken = signAccessToken({ sub: user.id, email: user.email, role: user.role });
    const refreshToken = signRefreshToken({ sub: user.id, jti, familyId });
    const expiresAt = new Date(Date.now() + env.JWT_REFRESH_EXPIRES_DAYS * 24 * 60 * 60 * 1000);
    await repo.saveRefreshToken({
      userId: user.id,
      tokenHash: hashToken(refreshToken),
      familyId,
      expiresAt,
      revokedAt: null,
      replacedBy: null,
      userAgent,
      ipAddress,
    });
    return { accessToken, refreshToken };
  }

  router.get('/session', optionalAuth, async (req, res) => {
    if (req.auth) {
      const user = await repo.findUserById(req.auth.sub);
      if (user && user.status === 'active') {
        const existingCsrf = req.cookies?.[CSRF_COOKIE_NAME] as string | undefined;
        if (existingCsrf) res.setHeader('X-CSRF-Token', existingCsrf);
        res.json({ authenticated: true, user: user.profile });
        return;
      }
    }

    const rawRefresh = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
    if (!rawRefresh) {
      res.json({ authenticated: false, user: null });
      return;
    }

    try {
      const decoded = verifyRefreshToken(rawRefresh);
      const stored = await repo.findRefreshTokenByHash(hashToken(rawRefresh));
      if (!stored || stored.revokedAt || stored.expiresAt.getTime() < Date.now()) {
        clearSessionCookies(res);
        res.json({ authenticated: false, user: null });
        return;
      }
      const user = await repo.findUserById(decoded.sub);
      if (!user || user.status !== 'active') {
        clearSessionCookies(res);
        res.json({ authenticated: false, user: null });
        return;
      }
      const { accessToken, refreshToken } = await issueSessionTokens(
        user,
        stored.familyId,
        req.headers['user-agent'],
        req.ip,
      );
      await repo.revokeRefreshToken(stored.id, hashToken(refreshToken));
      setSessionCookies(res, accessToken, refreshToken);
      res.json({ authenticated: true, user: user.profile });
    } catch {
      clearSessionCookies(res);
      res.json({ authenticated: false, user: null });
    }
  });

  router.get('/me', requireAuth, async (req, res) => {
    const user = await repo.findUserById(req.auth!.sub);
    if (!user) throw new UnauthorizedError('Account not found');
    if (user.status === 'suspended') throw new ForbiddenError('Account is suspended');
    res.json(user.profile);
  });

  router.post('/register', authRateLimiter, validateBody(registerSchema), async (req, res) => {
    const { fullName, email, password } = req.body as z.infer<typeof registerSchema>;
    const passwordHash = await hashPassword(password);
    // Role is always fixed to 'user' on self-registration — never trusted from client payload
    const created = await repo.createUser({ fullName, email, passwordHash, role: 'user' });
    await repo.recordConsent(created.id, 'terms_and_privacy', true, req.ip);

    const familyId = generateOpaqueToken(12);
    const { accessToken, refreshToken } = await issueSessionTokens(
      created,
      familyId,
      req.headers['user-agent'],
      req.ip,
    );
    setSessionCookies(res, accessToken, refreshToken);
    res.status(201).json(created.profile);
  });

  router.post('/login', authRateLimiter, validateBody(loginSchema), async (req, res) => {
    const { email, password } = req.body as z.infer<typeof loginSchema>;
    const user = await repo.findUserByEmail(email);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password', 'INVALID_CREDENTIALS');
    }
    if (user.status === 'suspended') {
      throw new ForbiddenError('Account is suspended. Contact an administrator.', 'ACCOUNT_SUSPENDED');
    }
    const valid = await verifyPassword(user.passwordHash, password);
    if (!valid) {
      throw new UnauthorizedError('Invalid email or password', 'INVALID_CREDENTIALS');
    }

    const familyId = generateOpaqueToken(12);
    const { accessToken, refreshToken } = await issueSessionTokens(
      user,
      familyId,
      req.headers['user-agent'],
      req.ip,
    );
    setSessionCookies(res, accessToken, refreshToken);
    res.json(user.profile);
  });

  router.post('/refresh', async (req, res) => {
    const rawRefresh =
      (req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined) ||
      (typeof req.body?.refreshToken === 'string' ? req.body.refreshToken : undefined);

    if (!rawRefresh) {
      throw new UnauthorizedError('Refresh token missing', 'REFRESH_MISSING');
    }

    let decoded;
    try {
      decoded = verifyRefreshToken(rawRefresh);
    } catch {
      clearSessionCookies(res);
      throw new UnauthorizedError('Invalid refresh token', 'REFRESH_INVALID');
    }

    const tokenHash = hashToken(rawRefresh);
    const stored = await repo.findRefreshTokenByHash(tokenHash);
    if (!stored) {
      clearSessionCookies(res);
      throw new UnauthorizedError('Refresh session not found', 'REFRESH_REVOKED');
    }

    // Reuse detection: if an already-revoked refresh token is presented, revoke the entire family!
    if (stored.revokedAt) {
      logger.warn({ userId: stored.userId, familyId: stored.familyId }, 'Refresh token reuse detected');
      await repo.revokeRefreshTokenFamily(stored.familyId);
      clearSessionCookies(res);
      throw new UnauthorizedError('Session invalidated due to token reuse', 'TOKEN_REUSE_DETECTED');
    }

    if (stored.expiresAt.getTime() < Date.now()) {
      await repo.revokeRefreshToken(stored.id);
      clearSessionCookies(res);
      throw new UnauthorizedError('Refresh token expired', 'REFRESH_EXPIRED');
    }

    const user = await repo.findUserById(decoded.sub);
    if (!user || user.status === 'suspended') {
      await repo.revokeRefreshTokenFamily(stored.familyId);
      clearSessionCookies(res);
      throw new UnauthorizedError('Account unavailable');
    }

    const { accessToken, refreshToken } = await issueSessionTokens(
      user,
      stored.familyId,
      req.headers['user-agent'],
      req.ip,
    );
    await repo.revokeRefreshToken(stored.id, hashToken(refreshToken));
    setSessionCookies(res, accessToken, refreshToken);
    res.json({ authenticated: true, user: user.profile });
  });

  router.post('/logout', async (req, res) => {
    const rawRefresh = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
    if (rawRefresh) {
      const stored = await repo.findRefreshTokenByHash(hashToken(rawRefresh));
      if (stored) {
        await repo.revokeRefreshTokenFamily(stored.familyId);
      }
    }
    clearSessionCookies(res);
    res.status(204).send();
  });

  router.post(
    '/forgot-password',
    authRateLimiter,
    validateBody(forgotSchema),
    async (req, res) => {
      const { email } = req.body as z.infer<typeof forgotSchema>;
      const user = await repo.findUserByEmail(email);
      if (user) {
        const plainToken = generateOpaqueToken(16);
        const expiresAt = new Date(
          Date.now() + env.PASSWORD_RESET_EXPIRES_MINUTES * 60 * 1000,
        );
        await repo.savePasswordResetToken({
          userId: user.id,
          tokenHash: hashToken(plainToken),
          expiresAt,
          usedAt: null,
        });
        // Never log or return raw token in response body
        logger.info({ userId: user.id }, 'Password reset token issued');
      }
      res.json({
        message:
          'If an account matches this email, password reset instructions have been queued.',
      });
    },
  );

  router.post(
    '/reset-password',
    authRateLimiter,
    validateBody(resetSchema),
    async (req, res) => {
      const { token, newPassword } = req.body as z.infer<typeof resetSchema>;
      const consumed = await repo.consumePasswordResetToken(hashToken(token));
      if (!consumed) {
        throw new UnauthorizedError('Invalid or expired password reset token', 'INVALID_TOKEN');
      }
      const nextHash = await hashPassword(newPassword);
      await repo.updatePasswordHash(consumed.userId, nextHash);
      await repo.revokeAllUserRefreshTokens(consumed.userId);
      res.json({ message: 'Password updated successfully. You may now sign in.' });
    },
  );

  return router;
}
