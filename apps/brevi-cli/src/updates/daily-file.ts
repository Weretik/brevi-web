import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';

const day = 24 * 60 * 60 * 1000;

/** A file of the CLI in `~/.brevi` (on Windows `%USERPROFILE%\.brevi`), next to the token. */
export const breviFile = (name: string, home: string = homedir()): string =>
  join(home, '.brevi', name);

/** Whether the file is missing or was written more than a day before `now`. */
export async function isStale(path: string, now: number): Promise<boolean> {
  try {
    return now - (await stat(path)).mtimeMs > day;
  } catch {
    return true;
  }
}

export async function readText(path: string): Promise<string | null> {
  try {
    return await readFile(path, 'utf8');
  } catch {
    return null;
  }
}

export async function writeText(path: string, text: string): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, text, 'utf8');
}

/** A GET that gives up after a few seconds: an update check must never hold a command up. */
export async function fetchText(url: string, fetchImpl: typeof fetch): Promise<string | null> {
  try {
    const response = await fetchImpl(url, {
      headers: { 'User-Agent': 'brevi-cli' },
      signal: AbortSignal.timeout(5000),
    });
    return response.ok ? await response.text() : null;
  } catch {
    return null;
  }
}
