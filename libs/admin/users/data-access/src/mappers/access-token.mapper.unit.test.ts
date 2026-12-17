import { describe, expect, it } from 'vitest';

import { mapAccessToken, mapAccessTokens, mapCreatedAccessToken } from './access-token.mapper';

const row = {
  id: '0193f2c1-0000-7000-8000-000000000001',
  name: 'Ноутбук',
  prefix: 'abcdefgh',
  createdAt: '2026-12-17T10:00:00Z',
  expiresAt: '2027-01-16T10:00:00Z',
  lastUsedAt: null,
  revokedAt: null,
};

describe('access token mapper', () => {
  it('maps the server list', () => {
    expect(mapAccessTokens([row])).toEqual([row]);
  });

  it('rejects a missing field', () => {
    expect(() => mapAccessToken({ ...row, prefix: undefined })).toThrow();
    expect(() => mapAccessToken({ ...row, revokedAt: undefined })).toThrow();
    expect(() => mapAccessTokens(null)).toThrow();
  });

  it('maps a new token with its value', () => {
    const created = {
      id: row.id,
      name: row.name,
      token: 'brv_abc',
      prefix: 'abcdefgh',
      expiresAt: row.expiresAt,
    };
    expect(mapCreatedAccessToken(created)).toEqual(created);
    expect(() => mapCreatedAccessToken({ ...created, token: undefined })).toThrow();
  });
});
