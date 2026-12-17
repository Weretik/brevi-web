import { readFile } from 'node:fs/promises';

/** The parts of BreviERP `openapi.json` the CLI reads. */
export interface OpenApiSpec {
  paths: Record<string, Record<string, RawOperation>>;
  components?: { schemas?: Record<string, unknown> };
}

interface RawOperation {
  operationId?: string;
  summary?: string;
  description?: string;
  tags?: string[];
  parameters?: Parameter[];
  requestBody?: { required?: boolean; content?: Record<string, { schema?: unknown }> };
  responses?: Record<string, { content?: Record<string, { schema?: unknown }> }>;
}

export interface Parameter {
  name: string;
  in: 'path' | 'query' | 'header' | 'cookie';
  required?: boolean;
  schema?: unknown;
}

/** One API operation: `brevi api call <operationId>` addresses it by this id. */
export interface Operation {
  operationId: string;
  method: string;
  path: string;
  tag: string;
  summary: string;
  description?: string;
  parameters: Parameter[];
  body?: { contentType: string; required: boolean; schema?: unknown };
  response?: unknown;
}

const methods = ['get', 'post', 'put', 'patch', 'delete'];

/**
 * The contract the admin is built on: brevi-web keeps a copy of BreviERP `openapi.json` from `master`
 * (`npm run contracts:sync`), so the CLI knows every endpoint without a hand-written list.
 */
export const specUrl = new URL('../../../../docs/contracts/openapi/openapi.json', import.meta.url);

export async function loadSpec(path: URL | string = specUrl): Promise<OpenApiSpec> {
  return JSON.parse(await readFile(path, 'utf8')) as OpenApiSpec;
}

export function operations(spec: OpenApiSpec): Operation[] {
  return Object.entries(spec.paths).flatMap(([path, item]) =>
    Object.entries(item)
      .filter(([method, op]) => methods.includes(method) && op.operationId)
      .map(([method, op]) => toOperation(path, method, op)),
  );
}

export function findOperation(spec: OpenApiSpec, operationId: string): Operation | undefined {
  return operations(spec).find((op) => op.operationId === operationId);
}

function toOperation(path: string, method: string, op: RawOperation): Operation {
  const [contentType, media] = Object.entries(op.requestBody?.content ?? {})[0] ?? [];
  const success = Object.entries(op.responses ?? {}).find(([code]) => code.startsWith('2'))?.[1];
  return {
    operationId: op.operationId ?? '',
    method: method.toUpperCase(),
    path,
    tag: op.tags?.[0] ?? '',
    summary: op.summary ?? '',
    description: op.description !== op.summary ? op.description : undefined,
    parameters: (op.parameters ?? []).filter((p) => p.in === 'path' || p.in === 'query'),
    body: contentType
      ? { contentType, required: op.requestBody?.required ?? false, schema: media?.schema }
      : undefined,
    response: Object.values(success?.content ?? {})[0]?.schema,
  };
}
