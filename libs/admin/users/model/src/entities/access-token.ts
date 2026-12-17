/**
 * A personal access token of the admin CLI (BreviERP CLI-001). The server keeps only its hash; the list shows the
 * first characters so the person recognises it.
 */
export interface AccessToken {
  id: string;
  name: string;
  /** The first 8 characters after `brv_`. */
  prefix: string;
  createdAt: string;
  expiresAt: string;
  lastUsedAt: string | null;
  revokedAt: string | null;
}

/** The answer to «Створити токен»: the only time the token itself is shown. */
export interface CreatedAccessToken {
  id: string;
  name: string;
  token: string;
  prefix: string;
  expiresAt: string;
}

export type AccessTokenLifetime = 7 | 30 | 90;

export const accessTokenLifetimes: readonly AccessTokenLifetime[] = [7, 30, 90];
export const defaultAccessTokenLifetime: AccessTokenLifetime = 30;

/** Matches the server limit of active tokens per person. */
export const maxActiveAccessTokens = 5;

export interface CreateAccessTokenInput {
  name: string;
  lifetimeDays: AccessTokenLifetime;
}

export type AccessTokenStatus = 'active' | 'expired' | 'revoked';

export const accessTokenStatusOf = (token: AccessToken, now: Date): AccessTokenStatus => {
  if (token.revokedAt) return 'revoked';
  return new Date(token.expiresAt).getTime() <= now.getTime() ? 'expired' : 'active';
};

export const countActiveAccessTokens = (tokens: readonly AccessToken[], now: Date): number =>
  tokens.filter((token) => accessTokenStatusOf(token, now) === 'active').length;

/** A date of the token list, as 17.12.2026. */
export const formatAccessTokenDate = (iso: string): string =>
  new Date(iso).toLocaleDateString('uk-UA', { day: '2-digit', month: '2-digit', year: 'numeric' });
