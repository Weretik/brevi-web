import { existsSync } from 'node:fs';

import { breviFile, fetchText, isStale, writeText } from './daily-file.ts';

/** The contract on brevi-web `master` (public), synced daily with the BreviERP API that is deployed. */
export const latestContractUrl =
  'https://raw.githubusercontent.com/Weretik/brevi-web/master/docs/contracts/openapi/openapi.json';

export interface RefreshOptions {
  /** Only the Windows `brevi.exe` refreshes; in the repository the contract is the synced file itself. */
  release: boolean;
  path?: string;
  now?: number;
  fetchImpl?: typeof fetch;
}

/**
 * For `brevi.exe`: at most once a day downloads the latest contract to `~/.brevi/openapi.json`, so new API
 * operations reach the director without a new release. Returns that file, or null to use the bundled copy
 * (offline on the first run, or not the exe).
 */
export async function refreshedContractPath(options: RefreshOptions): Promise<string | null> {
  if (!options.release) return null;
  const path = options.path ?? breviFile('openapi.json');
  if (await isStale(path, options.now ?? Date.now())) {
    const text = await fetchText(latestContractUrl, options.fetchImpl ?? fetch);
    if (text && isContract(text)) await writeText(path, text);
  }
  return existsSync(path) ? path : null;
}

function isContract(text: string): boolean {
  try {
    const document = JSON.parse(text) as { openapi?: unknown; paths?: unknown };
    return typeof document.openapi === 'string' && typeof document.paths === 'object';
  } catch {
    return false;
  }
}
