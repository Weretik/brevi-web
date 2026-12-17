import type { OpenApiSpec } from './spec.ts';

/**
 * Inlines `$ref`s so the agent sees the real fields of a request or a response in one piece. A type that
 * refers to itself, or nesting deeper than `depth`, stays as `{ "$ref": "Name" }`.
 */
export function expandSchema(
  spec: OpenApiSpec,
  schema: unknown,
  depth = 4,
  seen: readonly string[] = [],
): unknown {
  if (Array.isArray(schema)) return schema.map((item) => expandSchema(spec, item, depth, seen));
  if (!schema || typeof schema !== 'object') return schema;

  const ref = (schema as { $ref?: string }).$ref;
  if (ref) {
    const name = ref.split('/').pop() ?? ref;
    const target = spec.components?.schemas?.[name];
    if (!target || depth <= 0 || seen.includes(name)) return { $ref: name };
    return expandSchema(spec, target, depth - 1, [...seen, name]);
  }

  return Object.fromEntries(
    Object.entries(schema).map(([key, value]) => [key, expandSchema(spec, value, depth, seen)]),
  );
}
