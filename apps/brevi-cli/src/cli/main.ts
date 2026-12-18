#!/usr/bin/env node
import { route } from './router.ts';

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
  } catch (error) {
    // A network failure or a bug: one line, never a stack trace with request details.
    process.stderr.write(`Помилка: ${(error as Error).message}\n`);
    process.exitCode = 1;
  }
}

void main();
