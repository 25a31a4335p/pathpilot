import { describe, expect, it } from 'vitest';
import { hashPassword, hashToken, signAccessToken, verifyAccessToken, verifyPassword } from '../../src/utils/crypto.js';

describe('Crypto & Argon2id utilities', () => {
  it('hashes passwords with Argon2id and verifies without storing plaintext', async () => {
    const hash = await hashPassword('PathPilot@2026');
    expect(hash.startsWith('$argon2id$')).toBe(true);
    expect(hash).not.toContain('PathPilot@2026');
    expect(await verifyPassword(hash, 'PathPilot@2026')).toBe(true);
    expect(await verifyPassword(hash, 'WrongPass@2026')).toBe(false);
  });

  it('produces deterministic SHA-256 hashes for refresh/reset tokens', () => {
    const h1 = hashToken('sample-token-123');
    const h2 = hashToken('sample-token-123');
    expect(h1).toBe(h2);
    expect(h1).toHaveLength(64);
  });

  it('signs and verifies JWT access tokens', () => {
    const token = signAccessToken({ sub: 'usr-1', email: 'u@demo.in', role: 'user' });
    const decoded = verifyAccessToken(token);
    expect(decoded.sub).toBe('usr-1');
    expect(decoded.role).toBe('user');
    expect(decoded.type).toBe('access');
  });
});
