import { breviFile, fetchText, isStale, readText, writeText } from './daily-file.ts';

export const latestReleaseUrl = 'https://api.github.com/repos/Weretik/brevi-web/releases/latest';

export interface UpdateCheckOptions {
  /** The running version, such as `0.3.57`; null outside a release build, which never checks. */
  current: string | null;
  path?: string;
  now?: number;
  fetchImpl?: typeof fetch;
}

/**
 * At most once a day asks GitHub for the latest `brevi.exe` release and remembers it in
 * `~/.brevi/latest-release.txt`. Returns a one-line notice when a newer release exists, else null.
 */
export async function updateNotice(options: UpdateCheckOptions): Promise<string | null> {
  if (!options.current) return null;
  const path = options.path ?? breviFile('latest-release.txt');
  if (await isStale(path, options.now ?? Date.now())) {
    const body = await fetchText(latestReleaseUrl, options.fetchImpl ?? fetch);
    const tag = body ? tagOf(body) : null;
    if (tag) await writeText(path, tag);
  }
  const latest = (await readText(path))?.trim().replace(/^cli-v/, '');
  return latest && latest !== options.current
    ? `Є нова версія brevi ${latest} (у вас ${options.current}). Оновіть: .\\update.ps1 у папці brevi.`
    : null;
}

function tagOf(body: string): string | null {
  try {
    const tag = (JSON.parse(body) as { tag_name?: unknown }).tag_name;
    return typeof tag === 'string' ? tag : null;
  } catch {
    return null;
  }
}
