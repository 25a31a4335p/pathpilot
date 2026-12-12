import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../../config/env.js';

export interface StoredFileMeta {
  storageKey: string;
  sizeBytes: number;
  sha256: string;
}

export interface FileStorageProvider {
  save(buffer: Buffer, originalName: string, userId: string): Promise<StoredFileMeta>;
  read(storageKey: string): Promise<Buffer>;
  remove(storageKey: string): Promise<void>;
}

const ALLOWED_EXTENSIONS = new Set(['.pdf', '.doc', '.docx']);

export function sanitizeResumeExtension(originalName: string): string {
  const ext = path.extname(originalName).toLowerCase();
  return ALLOWED_EXTENSIONS.has(ext) ? ext : '.pdf';
}

export class LocalDiskStorageProvider implements FileStorageProvider {
  private readonly baseDir: string;

  constructor(baseDir = env.LOCAL_UPLOAD_DIR) {
    this.baseDir = path.resolve(baseDir);
  }

  async save(buffer: Buffer, originalName: string, userId: string): Promise<StoredFileMeta> {
    await fs.mkdir(this.baseDir, { recursive: true });
    const ext = sanitizeResumeExtension(originalName);
    const randomId = crypto.randomUUID();
    const safeUserPrefix = userId.replace(/[^a-zA-Z0-9_-]/g, '');
    const storageKey = `${safeUserPrefix}_${randomId}${ext}`;
    const fullPath = path.join(this.baseDir, storageKey);
    await fs.writeFile(fullPath, buffer);
    const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');
    return {
      storageKey,
      sizeBytes: buffer.byteLength,
      sha256,
    };
  }

  async read(storageKey: string): Promise<Buffer> {
    const safeKey = path.basename(storageKey);
    const fullPath = path.join(this.baseDir, safeKey);
    return fs.readFile(fullPath);
  }

  async remove(storageKey: string): Promise<void> {
    const safeKey = path.basename(storageKey);
    const fullPath = path.join(this.baseDir, safeKey);
    await fs.unlink(fullPath).catch(() => undefined);
  }
}

export const resumeStorage: FileStorageProvider = new LocalDiskStorageProvider();
