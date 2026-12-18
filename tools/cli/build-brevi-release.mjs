#!/usr/bin/env node
// Builds the folder the director gets from GitHub Releases (ADR-0005): `brevi.exe` (a Node single executable
// of apps/brevi-cli), the contract it reads, the brevi-admin skill and the Codex rules, with every command
// written as `.\brevi.exe`. Run on Windows for a Windows exe (the release workflow does); elsewhere it builds
// an exe for the current system, which is enough to test the folder.
import { execFileSync } from 'node:child_process';
import {
  cpSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';

import { build } from 'esbuild';

const root = path.resolve(import.meta.dirname, '../..');
const out = path.join(root, 'dist/brevi-release');
const work = path.join(root, 'dist/brevi-sea');
const exe = path.join(out, process.platform === 'win32' ? 'brevi.exe' : 'brevi');
const repoCommand = 'node apps/brevi-cli/src/cli/main.ts';
const releaseCommand = '.\\brevi.exe';
// The release workflow passes 0.3.<run number>; a local build is marked as such.
const version = process.env.BREVI_CLI_VERSION ?? '0.0.0-local';

rmSync(out, { recursive: true, force: true });
rmSync(work, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
mkdirSync(work, { recursive: true });

// 1. One CommonJS file with the CLI and its code, as a single executable needs.
await build({
  entryPoints: [path.join(root, 'apps/brevi-cli/src/cli/main.ts')],
  outfile: path.join(work, 'brevi.cjs'),
  bundle: true,
  platform: 'node',
  format: 'cjs',
  target: 'node24',
  define: { BREVI_CLI_VERSION: JSON.stringify(version) },
  logLevel: 'warning',
});

// 2. Node packs it into a blob and injects it into a copy of its own executable.
const blob = path.join(work, 'brevi.blob');
writeFileSync(
  path.join(work, 'sea-config.json'),
  JSON.stringify({
    main: path.join(work, 'brevi.cjs'),
    output: blob,
    disableExperimentalSEAWarning: true,
  }),
);
execFileSync(process.execPath, ['--experimental-sea-config', path.join(work, 'sea-config.json')], {
  stdio: 'inherit',
});
cpSync(process.execPath, exe);
execFileSync(
  'npx',
  [
    '--yes',
    'postject@1.0.0-alpha.6',
    exe,
    'NODE_SEA_BLOB',
    blob,
    '--sentinel-fuse',
    'NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2',
  ],
  { stdio: 'inherit', shell: process.platform === 'win32' },
);

// 3. The contract next to the exe, where the CLI looks for it.
cpSync(path.join(root, 'docs/contracts/openapi/openapi.json'), path.join(out, 'openapi.json'));

// 4. The skill, with the exe command instead of the repository one.
const skill = path.join(out, '.agents/skills/brevi-admin');
cpSync(path.join(root, '.agents/skills/brevi-admin'), skill, { recursive: true });
for (const file of files(skill).filter((name) => name.endsWith('.md'))) {
  const text = readFileSync(file, 'utf8')
    .replace(
      / from the brevi-web root \(Node 24[\s\S]*?`\.\\brevi\.exe <command>`\./,
      ' from this folder.',
    )
    .replaceAll(repoCommand, releaseCommand);
  writeFileSync(file, text);
}

// 5. The folder's own instructions, Codex rules and updater.
const release = path.join(root, 'apps/brevi-cli/release');
cpSync(path.join(release, 'AGENTS.md'), path.join(out, 'AGENTS.md'));
cpSync(path.join(release, 'update.ps1'), path.join(out, 'update.ps1'));
mkdirSync(path.join(out, '.codex/rules'), { recursive: true });
cpSync(path.join(release, 'brevi.rules'), path.join(out, '.codex/rules/brevi.rules'));

console.log(`Built ${path.relative(root, out)} (brevi-cli ${version})`);

function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? files(full) : [full];
  });
}
