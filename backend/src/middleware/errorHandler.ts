import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/errors.js';
import { logger } from '../utils/logger.js';

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof ZodError) {
    res.status(400).json({
      code: 'VALIDATION_ERROR',
      message: err.issues[0]?.message || 'Request validation failed',
      errors: err.flatten().fieldErrors,
    });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      code: err.code,
      message: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
    return;
  }

  // Handle Multer upload errors cleanly
  if (
    typeof err === 'object' &&
    err !== null &&
    'name' in err &&
    (err as { name: string }).name === 'MulterError'
  ) {
    const multerErr = err as unknown as { code?: string; message?: string };
    res.status(400).json({
      code: multerErr.code || 'UPLOAD_ERROR',
      message: multerErr.message || 'File upload failed',
    });
    return;
  }

  logger.error({ err, path: req.path, method: req.method }, 'Unhandled server error');
  res.status(500).json({
    code: 'INTERNAL_ERROR',
    message: 'An unexpected server error occurred',
  });
}
