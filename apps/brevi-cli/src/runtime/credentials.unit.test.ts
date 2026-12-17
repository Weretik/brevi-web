import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  defaultApiUrl,
  loadCredentials,
  removeCredentials,
  saveCredentials,
} from './credentials.ts';

const tempFile = async () => join(await mkdtemp(join(tmpdir(), 'brevi-cli-')), 'credentials.json');

describe('credentials', () => {
  it('keeps the token that login saved, and forgets it on logout', async () => {
    const path = await tempFile();
    await saveCredentials({ apiUrl: defaultApiUrl, token: 'brv_saved' }, path);

    expect(await loadCredentials({}, path)).toEqual({ apiUrl: defaultApiUrl, token: 'brv_saved' });
    await removeCredentials(path);
    expect(await loadCredentials({}, path)).toBeNull();
  });

  it('prefers BREVI_API_TOKEN and BREVI_API_URL from the environment', async () => {
    const env = { BREVI_API_TOKEN: 'brv_env', BREVI_API_URL: 'http://localhost:5000' };

    expect(await loadCredentials(env, await tempFile())).toEqual({
      apiUrl: 'http://localhost:5000',
      token: 'brv_env',
    });
  });
});
