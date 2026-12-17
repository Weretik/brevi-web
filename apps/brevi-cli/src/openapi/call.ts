import { readFile } from 'node:fs/promises';

import { findOperation } from './spec.ts';
import { requestUrl, sendRequest } from '../runtime/client.ts';
import { apiFailure, printJson, usageError } from '../runtime/output.ts';

import type { OpenApiSpec, Operation } from './spec.ts';
import type { RawRequest } from '../runtime/client.ts';
import type { Credentials } from '../runtime/credentials.ts';
import type { CommandResult } from '../runtime/output.ts';

export interface ApiCallOptions {
  /** `name=value`, path or query parameters by the operation's description. */
  param?: string[];
  /** JSON text, or `@file.json` to read it from a file. */
  body?: string;
  /** Really send a change. Without it a change is only shown (dry run). */
  yes?: boolean;
}

/**
 * `brevi api call <operationId>`: any operation of the API with the user's rights. A read runs at once;
 * a change (POST, PUT, PATCH, DELETE) is only printed until `--yes` is given, so the agent shows it to
 * the person first.
 */
export async function apiCall(
  spec: OpenApiSpec,
  credentials: Credentials,
  operationId: string | undefined,
  options: ApiCallOptions,
  fetchImpl: typeof fetch = fetch,
): Promise<CommandResult> {
  if (!operationId) return usageError('Вкажіть operationId: brevi api call <operationId>');
  const op = findOperation(spec, operationId);
  if (!op)
    return usageError(`Немає операції ${operationId}. Список: brevi api list --search <слова>`);
  if (op.body && op.body.contentType !== 'application/json') {
    return usageError(
      `${operationId} приймає ${op.body.contentType}; файли через CLI поки не надсилаються.`,
    );
  }

  const built = await buildRequest(op, options);
  if (typeof built === 'string') return usageError(built);

  if (op.method !== 'GET' && !options.yes) {
    return printJson({
      dryRun: true,
      note: 'Нічого не змінено. Щоб виконати, повторіть з --yes.',
      operationId,
      method: built.method,
      url: requestUrl(credentials.apiUrl, built),
      body: built.body,
    });
  }

  const { status, body } = await sendRequest(credentials, built, fetchImpl);
  if (status >= 400) return apiFailure(status, body);
  return printJson(body ?? { status });
}

async function buildRequest(op: Operation, options: ApiCallOptions): Promise<RawRequest | string> {
  const values = new Map<string, string>();
  for (const pair of options.param ?? []) {
    const at = pair.indexOf('=');
    if (at < 1) return `Параметр має вигляд name=value: ${pair}`;
    values.set(pair.slice(0, at), pair.slice(at + 1));
  }

  let path = op.path;
  const query: Record<string, string> = {};
  for (const parameter of op.parameters) {
    const value = values.get(parameter.name);
    values.delete(parameter.name);
    if (value === undefined) {
      if (parameter.in === 'path' || parameter.required)
        return `Потрібен параметр ${parameter.name}`;
      continue;
    }
    if (parameter.in === 'path')
      path = path.replace(`{${parameter.name}}`, encodeURIComponent(value));
    else query[parameter.name] = value;
  }
  const unknown = [...values.keys()];
  if (unknown.length > 0) return `Операція не має параметрів: ${unknown.join(', ')}`;

  if (!op.body && options.body !== undefined) return 'Ця операція не приймає тіла (--body)';
  if (op.body?.required && options.body === undefined) return 'Потрібне тіло запиту: --body';
  let body: unknown;
  if (options.body !== undefined) {
    const text = options.body.startsWith('@')
      ? await readFile(options.body.slice(1), 'utf8')
      : options.body;
    try {
      body = JSON.parse(text);
    } catch {
      return 'Тіло запиту не є правильним JSON';
    }
  }
  return { method: op.method, path, query, body };
}
