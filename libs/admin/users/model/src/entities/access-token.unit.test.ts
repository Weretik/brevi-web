import { describe, expect, it } from 'vitest';

import { accessTokenStatusOf, countActiveAccessTokens } from './access-token';

import type { AccessToken } from './access-token';

const now = new Date('2026-12-17T10:00:00Z');
const token = (change: Partial<AccessToken> = {}): AccessToken => ({
  id: '1',
  name: 'Ноутбук',
  prefix: 'abcdefgh',
  createdAt: '2026-12-10T10:00:00Z',
  expiresAt: '2027-01-09T10:00:00Z',
  lastUsedAt: null,
  revokedAt: null,
  ...change,
});

describe('access token status', () => {
  it('is revoked, expired or active', () => {
    expect(accessTokenStatusOf(token({ revokedAt: '2026-12-11T10:00:00Z' }), now)).toBe('revoked');
    expect(accessTokenStatusOf(token({ expiresAt: '2026-12-17T10:00:00Z' }), now)).toBe('expired');
    expect(accessTokenStatusOf(token(), now)).toBe('active');
  });

  it('counts only active tokens', () => {
    expect(
      countActiveAccessTokens([token(), token({ revokedAt: '2026-12-11T10:00:00Z' })], now),
    ).toBe(1);
  });
});
