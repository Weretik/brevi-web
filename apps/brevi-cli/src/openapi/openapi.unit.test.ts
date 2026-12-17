import { describe, expect, it } from 'vitest';

import { apiCall } from './call.ts';
import { apiDescribe } from './describe.ts';
import { apiList } from './list.ts';
import { loadSpec, operations } from './spec.ts';

import type { OpenApiSpec } from './spec.ts';

/** A tiny contract with one read and one change, shaped like BreviERP `openapi.json`. */
const testSpec: OpenApiSpec = {
  paths: {
    '/api/reference/fabrics/{id}': {
      get: {
        operationId: 'getFabric',
        summary: 'Gets a fabric',
        tags: ['Fabrics'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          '200': {
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Fabric' } } },
          },
        },
      },
      put: {
        operationId: 'updateFabric',
        summary: 'Updates a fabric',
        tags: ['Fabrics'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/Fabric' } } },
        },
      },
    },
    '/api/clients': {
      get: {
        operationId: 'getClients',
        summary: 'Lists clients',
        tags: ['Clients'],
        parameters: [{ name: 'search', in: 'query', schema: { type: 'string' } }],
      },
    },
  },
  components: {
    schemas: {
      Fabric: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          provider: { $ref: '#/components/schemas/Provider' },
        },
      },
      Provider: { type: 'object', properties: { name: { type: 'string' } } },
    },
  },
};

const credentials = { apiUrl: 'https://api.brevi.test', token: 'brv_test' };

/** A fake API: remembers each request and answers with the given status and body. */
const fakeFetch = (status: number, body: unknown) => {
  const calls: { url: string; init?: RequestInit }[] = [];
  const fetchImpl = async (url: string, init?: RequestInit) => {
    calls.push({ url, init });
    return new Response(JSON.stringify(body), { status });
  };
  return { calls, fetchImpl: fetchImpl as unknown as typeof fetch };
};

describe('brevi api list and describe', () => {
  it('finds operations by words and by tag', () => {
    const found = JSON.parse(apiList(testSpec, { search: 'fabric', tag: 'fabrics' }).stdout ?? '');
    expect(found.map((op: { operationId: string }) => op.operationId)).toEqual([
      'getFabric',
      'updateFabric',
    ]);
  });

  it('describes an operation with its types inlined', () => {
    const described = JSON.parse(apiDescribe(testSpec, 'updateFabric').stdout ?? '');
    expect(described).toMatchObject({ method: 'PUT', path: '/api/reference/fabrics/{id}' });
    expect(described.body.schema.properties.provider.properties.name).toEqual({ type: 'string' });
  });

  it('reads the real BreviERP contract', async () => {
    const all = operations(await loadSpec());
    expect(all.length).toBeGreaterThan(100);
    expect(all.every((op) => op.operationId)).toBe(true);
  });
});

describe('brevi api call', () => {
  it('runs a read at once with the token, path and query parameters', async () => {
    const { calls, fetchImpl } = fakeFetch(200, [{ id: 1 }]);
    const result = await apiCall(
      testSpec,
      credentials,
      'getClients',
      { param: ['search=Нова пошта'] },
      fetchImpl,
    );
    expect(result.exitCode).toBe(0);
    expect(calls[0]?.url).toBe(
      'https://api.brevi.test/api/clients?search=%D0%9D%D0%BE%D0%B2%D0%B0+%D0%BF%D0%BE%D1%88%D1%82%D0%B0',
    );
    expect(new Headers(calls[0]?.init?.headers).get('Authorization')).toBe('Bearer brv_test');
  });

  it('only shows a change without --yes', async () => {
    const { calls, fetchImpl } = fakeFetch(200, {});
    const result = await apiCall(
      testSpec,
      credentials,
      'updateFabric',
      { param: ['id=7'], body: '{"name":"Бязь"}' },
      fetchImpl,
    );
    expect(calls).toHaveLength(0);
    expect(JSON.parse(result.stdout ?? '')).toMatchObject({
      dryRun: true,
      method: 'PUT',
      url: 'https://api.brevi.test/api/reference/fabrics/7',
      body: { name: 'Бязь' },
    });
  });

  it('sends a change with --yes and reports validation errors', async () => {
    const { calls, fetchImpl } = fakeFetch(400, {
      title: 'Bad',
      errors: { name: ['Вкажіть назву'] },
    });
    const result = await apiCall(
      testSpec,
      credentials,
      'updateFabric',
      { param: ['id=7'], body: '{"name":""}', yes: true },
      fetchImpl,
    );
    expect(calls[0]?.init?.method).toBe('PUT');
    expect(result).toMatchObject({ exitCode: 1 });
    expect(result.stderr).toContain('Вкажіть назву');
  });

  it('refuses a missing path parameter, an unknown one and bad JSON', async () => {
    const { fetchImpl } = fakeFetch(200, {});
    const call = (param: string[], body?: string) =>
      apiCall(testSpec, credentials, 'updateFabric', { param, body }, fetchImpl);
    expect((await call([], '{}')).stderr).toContain('Потрібен параметр id');
    expect((await call(['id=1', 'x=2'], '{}')).stderr).toContain('x');
    expect((await call(['id=1'], '{oops')).stderr).toContain('JSON');
  });
});
