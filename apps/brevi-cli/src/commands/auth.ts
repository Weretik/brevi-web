import { createApiClient } from '../runtime/client.ts';
import {
  credentialsPath,
  defaultApiUrl,
  loadCredentials,
  removeCredentials,
  saveCredentials,
} from '../runtime/credentials.ts';
import { apiFailure, printJson } from '../runtime/output.ts';

import type { CommandResult } from '../runtime/output.ts';

const tokenPattern = /^brv_[A-Za-z0-9_-]{43}$/;

/**
 * `brevi login`: asks for the token made in «Мій кабінет → Токени CLI», checks it against the API and
 * only then saves it.
 */
export async function login(readToken: () => Promise<string>): Promise<CommandResult> {
  const token = await readToken();
  if (!tokenPattern.test(token)) {
    return { exitCode: 2, stderr: 'Це не токен Brevi: він починається з brv_ і має 47 символів.' };
  }

  const apiUrl = process.env['BREVI_API_URL'] ?? defaultApiUrl;
  const me = await createApiClient({ apiUrl, token }).GET('/api/auth/session/me');
  if (!me.data) return apiFailure(me.response.status, me.error);

  await saveCredentials({ apiUrl, token });
  return {
    exitCode: 0,
    stdout: `Увійшли як ${me.data.fullName} (${me.data.email}). Токен збережено в ${credentialsPath()}.`,
  };
}

/** `brevi whoami`: who the saved token signs in as and with which roles. */
export async function whoami(): Promise<CommandResult> {
  const credentials = await loadCredentials();
  if (!credentials) return { exitCode: 1, stderr: 'Токена немає. Запустіть `brevi login`.' };

  const me = await createApiClient(credentials).GET('/api/auth/session/me');
  if (!me.data) return apiFailure(me.response.status, me.error);
  return printJson({ email: me.data.email, fullName: me.data.fullName, roles: me.data.roles });
}

/** `brevi logout`: forgets the token on this computer; revoke it in the admin to stop it everywhere. */
export async function logout(): Promise<CommandResult> {
  await removeCredentials();
  return {
    exitCode: 0,
    stdout:
      'Токен видалено з цього компʼютера. Щоб зупинити його всюди, відкличте його в кабінеті.',
  };
}
