import { describe, expect, it } from 'vitest';

import { listFabrics } from './fabrics.ts';
import { createApiClient } from '../runtime/client.ts';

const fabric = (id: number, name: string, isActive = true) => ({
  id,
  name,
  price: 100 + id,
  providerName: 'Текстиль',
  code: `FAB-${id}`,
  nameRu: null,
  composition: null,
  compositionRu: null,
  density: null,
  priceUpdatedAt: '2026-12-01',
  isActive,
  comment: null,
  proposalDescription: null,
  providerId: 1,
});

/** A fake API: remembers the request and answers with the given status and body. */
const fakeApi = (status: number, body: unknown) => {
  const requests: Request[] = [];
  const fetchImpl = async (input: string, init?: RequestInit) => {
    requests.push(new Request(input, init));
    return new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    });
  };
  const api = createApiClient(
    { apiUrl: 'https://api.brevi.test', token: 'brv_test' },
    fetchImpl as typeof fetch,
  );
  return { api, requests };
};

describe('brevi fabrics list', () => {
  it('sends the token and prints active fabrics as JSON', async () => {
    const { api, requests } = fakeApi(200, [fabric(1, 'Габардин'), fabric(2, 'Старий', false)]);

    const result = await listFabrics(api, {});

    expect(requests[0]?.url).toBe('https://api.brevi.test/api/reference/fabrics');
    expect(requests[0]?.headers.get('Authorization')).toBe('Bearer brv_test');
    expect(JSON.parse(result.stdout ?? '')).toEqual([
      expect.objectContaining({ id: 1, code: 'FAB-1', name: 'Габардин', price: 101 }),
    ]);
  });

  it('finds by every word in the name or the code, all with --all', async () => {
    const { api } = fakeApi(200, [fabric(1, 'Габардин синій'), fabric(2, 'Габардин', false)]);

    const found = await listFabrics(api, { search: 'габардин FAB-2', all: true });

    expect(JSON.parse(found.stdout ?? '')).toEqual([expect.objectContaining({ id: 2 })]);
  });

  it('turns a refused token into one line and exit code 1', async () => {
    const { api } = fakeApi(401, {});

    const result = await listFabrics(api, {});

    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain('Помилка 401');
  });
});
