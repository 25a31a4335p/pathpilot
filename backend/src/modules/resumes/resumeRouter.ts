import { Router } from 'express';
import multer from 'multer';
import { env } from '../../config/env.js';
import { resumeStorage } from '../../integrations/storage/resumeStorage.js';
import { requireAuth } from '../../middleware/auth.js';
import { NotFoundError, ValidationError } from '../../utils/errors.js';
import type { BackendRepository } from '../store/repository.js';

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: env.MAX_RESUME_SIZE_MB * 1024 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(new ValidationError('Only PDF, DOC, and DOCX resume files are supported'));
      return;
    }
    cb(null, true);
  },
});

export function createResumeRouter(repo: BackendRepository): Router {
  const router = Router();

  router.post('/upload', requireAuth, upload.single('file'), async (req, res) => {
    if (!req.file) {
      throw new ValidationError('No resume file provided');
    }
    const existing = await repo.getResumeRecordByUser(req.auth!.sub);
    if (existing) {
      await resumeStorage.remove(existing.storageKey);
      await repo.deleteResumeByUser(req.auth!.sub);
    }

    const stored = await resumeStorage.save(req.file.buffer, req.file.originalname, req.auth!.sub);
    const record = await repo.saveResumeRecord({
      userId: req.auth!.sub,
      originalName: req.file.originalname,
      storageKey: stored.storageKey,
      mimeType: req.file.mimetype,
      sizeBytes: stored.sizeBytes,
      sha256: stored.sha256,
    });

    res.status(201).json({
      id: record.id,
      fileName: record.originalName,
      sizeBytes: record.sizeBytes,
      sha256: record.sha256,
      uploadedAt: record.uploadedAt,
    });
  });

  router.get('/current', requireAuth, async (req, res) => {
    const rec = await repo.getResumeRecordByUser(req.auth!.sub);
    if (!rec) {
      throw new NotFoundError('No uploaded resume found');
    }
    const buf = await resumeStorage.read(rec.storageKey);
    res.setHeader('Content-Type', rec.mimeType);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${rec.originalName.replace(/"/g, '')}"`,
    );
    res.send(buf);
  });

  router.delete('/current', requireAuth, async (req, res) => {
    const removed = await repo.deleteResumeByUser(req.auth!.sub);
    if (removed) {
      await resumeStorage.remove(removed.storageKey);
    }
    res.status(204).send();
  });

  return router;
}
