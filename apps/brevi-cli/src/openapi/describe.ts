import { expandSchema } from './schema.ts';
import { findOperation } from './spec.ts';
import { printJson, usageError } from '../runtime/output.ts';

import type { OpenApiSpec } from './spec.ts';
import type { CommandResult } from '../runtime/output.ts';

/**
 * `brevi api describe <operationId>`: what the call needs (parameters, body fields) and what it returns,
 * with the types inlined. The agent reads it before `brevi api call`.
 */
export function apiDescribe(spec: OpenApiSpec, operationId: string | undefined): CommandResult {
  if (!operationId) return usageError('Вкажіть operationId: brevi api describe <operationId>');
  const op = findOperation(spec, operationId);
  if (!op)
    return usageError(`Немає операції ${operationId}. Список: brevi api list --search <слова>`);

  return printJson({
    operationId: op.operationId,
    method: op.method,
    path: op.path,
    tag: op.tag,
    summary: op.summary,
    description: op.description,
    parameters: op.parameters.map((p) => ({
      name: p.name,
      in: p.in,
      required: p.required ?? false,
      schema: expandSchema(spec, p.schema),
    })),
    body: op.body && {
      contentType: op.body.contentType,
      required: op.body.required,
      schema: expandSchema(spec, op.body.schema),
    },
    response: expandSchema(spec, op.response),
  });
}
