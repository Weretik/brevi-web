import { mkdtemp, readFile, utimes, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { describe, expect, it, vi } from 'vitest';

import { latestContractUrl, refreshedContractPath } from './contract-refresh.ts';

const tempFile = async () => join(await mkdtemp(join(tmpdir(), 'brevi-contract-')), 'openapi.json');
const contract = JSON.stringify({ openapi: '3.1.0', paths: { '/api/fabrics': {} } });
const answer = (body: string, ok = true) =>
  vi.fn(async () => new Response(body, { status: ok ? 200 : 500 })) as unknown as typeof fetch;
const day = 24 * 60 * 60 * 1000;

describe('refreshedContractPath', () => {
  it('does nothing outside the release build', async () => {
    const fetchImpl = answer(contract);

    expect(
      await refreshedContractPath({ release: false, path: await tempFile(), fetchImpl }),
    ).toBeNull();
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('downloads the contract from brevi-web master on the first run', async () => {
    const path = await tempFile();
    const fetchImpl = answer(contract);

    expect(await refreshedContractPath({ release: true, path, fetchImpl })).toBe(path);
    expect(fetchImpl).toHaveBeenCalledWith(latestContractUrl, expect.anything());
    expect(await readFile(path, 'utf8')).toBe(contract);
  });

  it('asks again only after a day', async () => {
    const path = await tempFile();
    await writeFile(path, contract);
    const fetchImpl = answer(contract);

    await refreshedContractPath({ release: true, path, fetchImpl, now: Date.now() + 1000 });
    expect(fetchImpl).not.toHaveBeenCalled();

    await refreshedContractPath({ release: true, path, fetchImpl, now: Date.now() + day + 1000 });
    expect(fetchImpl).toHaveBeenCalledOnce();
  });

  it('keeps the saved copy when the answer is not a contract', async () => {
    const path = await tempFile();
    await writeFile(path, contract);
    const old = new Date(Date.now() - 2 * day);
    await utimes(path, old, old);

    expect(await refreshedContractPath({ release: true, path, fetchImpl: answer('<html>') })).toBe(
      path,
    );
    expect(await readFile(path, 'utf8')).toBe(contract);
  });

  it('falls back to the bundled contract when offline on the first run', async () => {
    const fetchImpl = vi.fn(async () => {
      throw new Error('offline');
    }) as unknown as typeof fetch;

    expect(
      await refreshedContractPath({ release: true, path: await tempFile(), fetchImpl }),
    ).toBeNull();
  });
});
