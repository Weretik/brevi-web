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
