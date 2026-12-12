import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.js';
import { verifyAccessToken, type AccessTokenPayload } from '../utils/crypto.js';
import { ForbiddenError, UnauthorizedError } from '../utils/errors.js';

export const ACCESS_COOKIE_NAME = 'pp_access_token';
export const REFRESH_COOKIE_NAME = 'pp_refresh_token';
export const CSRF_COOKIE_NAME = 'pp_csrf_token';

declare module 'express-serve-static-core' {
  interface Request {
    auth?: AccessTokenPayload;
  }
}

function extractAccessToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  const cookieToken = req.cookies?.[ACCESS_COOKIE_NAME] as string | undefined;
  return cookieToken || null;
}

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const token = extractAccessToken(req);
  if (!token) {
    throw new UnauthorizedError('Authentication required');
  }
  try {
    req.auth = verifyAccessToken(token);
    next();
  } catch {
    throw new UnauthorizedError('Access token is invalid or expired', 'TOKEN_EXPIRED');
  }
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  const token = extractAccessToken(req);
  if (token) {
    try {
      req.auth = verifyAccessToken(token);
    } catch {
      req.auth = undefined;
    }
  }
  next();
}

export function requireRole(...allowedRoles: Array<'user' | 'admin'>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.auth) {
      throw new UnauthorizedError('Authentication required');
    }
    if (!allowedRoles.includes(req.auth.role)) {
      throw new ForbiddenError('Administrative role required on server');
    }
    next();
  };
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  requireRole('admin')(req, res, next);
}

function isAllowedDevLocalhostOrigin(origin: string): boolean {
  if (env.NODE_ENV !== 'development') return false;
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
}

const PRE_SESSION_AUTH_PATHS = new Set([
  '/api/v1/auth/login',
  '/api/v1/auth/register',
  '/api/v1/auth/forgot-password',
  '/api/v1/auth/reset-password',
]);

/**
 * Verifies CSRF protection for state-changing cookie-authenticated requests.
 * Requires either an explicit Bearer token or a matching double-submit CSRF header + allowed Origin.
 */
export function verifyCsrfForMutations(req: Request, _res: Response, next: NextFunction): void {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    next();
    return;
  }
  if (env.NODE_ENV === 'test') {
    next();
    return;
  }

  // Origin check when Origin header is present
  const origin = req.headers.origin;
  if (
    origin &&
    !env.allowedOriginsList.includes(origin) &&
    !isAllowedDevLocalhostOrigin(origin)
  ) {
    throw new ForbiddenError('Origin not allowed for state-changing request', 'CSRF_ORIGIN_BLOCKED');
  }

  // Credential-based pre-session endpoints establish a new session and do not rely on an existing cookie session.
  // Checking them against a stale/cross-host pp_csrf_token cookie would falsely block legitimate logins.
  if (PRE_SESSION_AUTH_PATHS.has(req.path)) {
    next();
    return;
  }

  // If authenticated via cookie (no Bearer header), validate double-submit CSRF cookie when present
  const hasBearer = req.headers.authorization?.startsWith('Bearer ');
  const csrfCookie = req.cookies?.[CSRF_COOKIE_NAME] as string | undefined;
  if (!hasBearer && csrfCookie) {
    const csrfHeader = req.headers['x-csrf-token'];
    if (typeof csrfHeader !== 'string' || csrfHeader !== csrfCookie) {
      throw new ForbiddenError('Invalid CSRF token', 'CSRF_TOKEN_INVALID');
    }
  }

  next();
}
