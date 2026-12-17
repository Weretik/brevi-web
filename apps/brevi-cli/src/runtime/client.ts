import createClient from 'openapi-fetch';

import type { Credentials } from './credentials.ts';
import type { paths } from '@admin/shared/contracts';

/**
 * The same typed client as the admin, generated from BreviERP `openapi.json`, but signed in with the
 * token (`Authorization: Bearer brv_…`) instead of the browser cookie. A path or a field that the API no
 * longer has breaks `typecheck`, not a run.
 */
export function createApiClient(credentials: Credentials, fetchImpl: typeof fetch = fetch) {
  return createClient<paths>({
    baseUrl: credentials.apiUrl,
    headers: { Authorization: `Bearer ${credentials.token}`, 'User-Agent': 'brevi-cli' },
    fetch: fetchImpl,
  });
}

export type ApiClient = ReturnType<typeof createApiClient>;

export interface RawRequest {
  method: string;
  /** Path with the path parameters already filled in. */
  path: string;
  query?: Record<string, string>;
  body?: unknown;
}

/** The URL a raw request goes to; `brevi api call` shows it in a dry run too. */
export function requestUrl(apiUrl: string, request: RawRequest): string {
  const url = new URL(request.path, apiUrl);
  for (const [key, value] of Object.entries(request.query ?? {})) url.searchParams.set(key, value);
  return url.toString();
}

/**
 * Any operation of the API, for `brevi api call`: the same token header, a JSON body. Typed commands such
 * as `fabrics list` use `createApiClient`; this is the general way in for everything else.
 */
export async function sendRequest(
  credentials: Credentials,
  request: RawRequest,
  fetchImpl: typeof fetch = fetch,
): Promise<{ status: number; body: unknown }> {
  const response = await fetchImpl(requestUrl(credentials.apiUrl, request), {
    method: request.method,
    headers: {
      Authorization: `Bearer ${credentials.token}`,
      'User-Agent': 'brevi-cli',
      Accept: 'application/json',
      ...(request.body === undefined ? {} : { 'Content-Type': 'application/json' }),
    },
    body: request.body === undefined ? undefined : JSON.stringify(request.body),
  });
  const text = await response.text();
  let body: unknown = text;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    // Not JSON (a file or plain text): keep the text.
  }
  return { status: response.status, body };
}
