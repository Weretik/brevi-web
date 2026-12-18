import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { describe, expect, it, vi } from 'vitest';

import { updateNotice } from './update-check.ts';

const tempFile = async () =>
  join(await mkdtemp(join(tmpdir(), 'brevi-release-')), 'latest-release.txt');
const latest = (tag: string) =>
  vi.fn(async () => new Response(JSON.stringify({ tag_name: tag }))) as unknown as typeof fetch;

describe('updateNotice', () => {
  it('never checks outside a release build', async () => {
    const fetchImpl = latest('cli-v0.3.9');

    expect(await updateNotice({ current: null, path: await tempFile(), fetchImpl })).toBeNull();
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('tells the director to run update.ps1 when a newer release exists', async () => {
    const notice = await updateNotice({
      current: '0.3.5',
      path: await tempFile(),
      fetchImpl: latest('cli-v0.3.9'),
    });

    expect(notice).toContain('0.3.9');
    expect(notice).toContain('0.3.5');
    expect(notice).toContain('.\\update.ps1');
  });

  it('stays silent on the latest version', async () => {
    expect(
      await updateNotice({
        current: '0.3.9',
        path: await tempFile(),
        fetchImpl: latest('cli-v0.3.9'),
      }),
    ).toBeNull();
  });

  it('uses the remembered release for a day without asking GitHub', async () => {
    const path = await tempFile();
    await writeFile(path, 'cli-v0.3.9');
    const fetchImpl = latest('cli-v0.4.0');

    const notice = await updateNotice({
      current: '0.3.5',
      path,
      fetchImpl,
      now: Date.now() + 1000,
    });

    expect(fetchImpl).not.toHaveBeenCalled();
    expect(notice).toContain('0.3.9');
  });

  it('stays silent when GitHub cannot be reached', async () => {
    const fetchImpl = vi.fn(async () => {
      throw new Error('offline');
    }) as unknown as typeof fetch;

    expect(await updateNotice({ current: '0.3.5', path: await tempFile(), fetchImpl })).toBeNull();
  });
});
