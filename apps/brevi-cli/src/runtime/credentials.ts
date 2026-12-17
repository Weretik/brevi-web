import { chmod, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';

/** Where the CLI talks to and with which token. */
export interface Credentials {
  apiUrl: string;
  token: string;
}

export const defaultApiUrl = 'https://api.brevi.com.ua';

/** `~/.brevi/credentials.json`: on Windows `C:\Users\<name>\.brevi\credentials.json`. */
export const credentialsPath = (home: string = homedir()): string =>
  join(home, '.brevi', 'credentials.json');

/**
 * The token comes from `BREVI_API_TOKEN` (for a one-off run or CI) or from the file `brevi login` wrote.
 * `BREVI_API_URL` points the CLI at another server, for example a local API.
 */
export async function loadCredentials(
  env: NodeJS.ProcessEnv = process.env,
  path: string = credentialsPath(),
): Promise<Credentials | null> {
  const apiUrl = env['BREVI_API_URL'] ?? defaultApiUrl;
  if (env['BREVI_API_TOKEN']) return { apiUrl, token: env['BREVI_API_TOKEN'] };

  try {
    const saved = JSON.parse(await readFile(path, 'utf8')) as Partial<Credentials>;
    if (typeof saved.token !== 'string') return null;
    return { apiUrl: env['BREVI_API_URL'] ?? saved.apiUrl ?? defaultApiUrl, token: saved.token };
  } catch {
    return null;
  }
}

/** Only the owner of the file may read it (on Windows the user's profile folder already is private). */
export async function saveCredentials(credentials: Credentials, path: string = credentialsPath()) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, JSON.stringify(credentials, null, 2), { encoding: 'utf8', mode: 0o600 });
  await chmod(path, 0o600);
}

export async function removeCredentials(path: string = credentialsPath()) {
  await rm(path, { force: true });
}
