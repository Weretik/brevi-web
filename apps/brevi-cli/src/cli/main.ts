#!/usr/bin/env node
import { releaseVersion } from './help.ts';
import { route } from './router.ts';
import { updateNotice } from '../updates/update-check.ts';

/**
 * Entry point: `node apps/brevi-cli/src/cli/main.ts …` (Node runs TypeScript directly, no build),
 * `npm run brevi -- …` from the repository root, or `brevi.exe …` from the Windows release.
 */
async function main(): Promise<void> {
  try {
    const result = await route(process.argv.slice(2));
    if (result.stdout) process.stdout.write(`${result.stdout}\n`);
    if (result.stderr) process.stderr.write(`${result.stderr}\n`);
    process.exitCode = result.exitCode;
    const notice = await updateNotice({ current: releaseVersion });
    if (notice) process.stderr.write(`${notice}\n`);
  } catch (error) {
    // A network failure or a bug: one line, never a stack trace with request details.
    process.stderr.write(`Помилка: ${(error as Error).message}\n`);
    process.exitCode = 1;
  }
}

void main();
