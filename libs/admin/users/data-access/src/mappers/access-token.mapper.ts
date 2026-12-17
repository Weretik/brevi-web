import { isNullableString } from './staff-account.mapper';

import type { components } from '@admin/shared/contracts';
import type { AccessToken, CreatedAccessToken } from '@admin/users/model';

type AccessTokenResponse = components['schemas']['AccessTokenResponse'];
type CreatedAccessTokenResponse = components['schemas']['CreatedAccessTokenResponse'];

const isString = (value: unknown): value is string => typeof value === 'string';

const isAccessTokenResponse = (value: unknown): value is AccessTokenResponse => {
  if (!value || typeof value !== 'object') return false;
  const row = value as Partial<AccessTokenResponse>;
  return (
    isString(row.id) &&
    isString(row.name) &&
    isString(row.prefix) &&
    isString(row.createdAt) &&
    isString(row.expiresAt) &&
    isNullableString(row.lastUsedAt) &&
    isNullableString(row.revokedAt)
  );
};

/** A token in a list; the server never sends the token itself here. */
export const mapAccessToken = (value: unknown): AccessToken => {
  if (!isAccessTokenResponse(value)) throw new Error('Некоректна відповідь про токен.');
  return {
    id: value.id,
    name: value.name,
    prefix: value.prefix,
    createdAt: value.createdAt,
    expiresAt: value.expiresAt,
    lastUsedAt: value.lastUsedAt,
    revokedAt: value.revokedAt,
  };
};

export const mapAccessTokens = (value: unknown): AccessToken[] => {
  if (!Array.isArray(value)) throw new Error('Некоректний список токенів.');
  return value.map(mapAccessToken);
};

/** The one answer that holds the token, shown once. */
export const mapCreatedAccessToken = (value: unknown): CreatedAccessToken => {
  const row = (value ?? {}) as Partial<CreatedAccessTokenResponse>;
  if (![row.id, row.name, row.token, row.prefix, row.expiresAt].every(isString)) {
    throw new Error('Некоректна відповідь про новий токен.');
  }
  return {
    id: row.id as string,
    name: row.name as string,
    token: row.token as string,
    prefix: row.prefix as string,
    expiresAt: row.expiresAt as string,
  };
};
