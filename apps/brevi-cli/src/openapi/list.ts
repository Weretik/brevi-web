import { operations } from './spec.ts';
import { printJson, printTable } from '../runtime/output.ts';

import type { OpenApiSpec } from './spec.ts';
import type { CommandResult } from '../runtime/output.ts';

export interface ApiListOptions {
  /** Words that must all be in the id, path, tag or summary. */
  search?: string;
  /** Only operations of this tag (a section of the admin, for example `Fabrics`). */
  tag?: string;
  table?: boolean;
}

/** `brevi api list`: every operation of the API, so the agent finds the one it needs. */
export function apiList(spec: OpenApiSpec, options: ApiListOptions): CommandResult {
  const words = (options.search ?? '').toLowerCase().split(/\s+/).filter(Boolean);
  const tag = options.tag?.toLowerCase();
  const rows = operations(spec)
    .filter((op) => !tag || op.tag.toLowerCase() === tag)
    .filter((op) => {
      const text = `${op.operationId} ${op.path} ${op.tag} ${op.summary}`.toLowerCase();
      return words.every((word) => text.includes(word));
    })
    .map(({ operationId, method, path, tag: opTag, summary }) => ({
      operationId,
      method,
      path,
      tag: opTag,
      summary,
    }));
  return options.table ? printTable(rows) : printJson(rows);
}
