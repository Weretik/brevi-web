import { apiFailure, printJson, printTable } from '../runtime/output.ts';

import type { ApiClient } from '../runtime/client.ts';
import type { CommandResult } from '../runtime/output.ts';

export interface FabricsListOptions {
  /** Words that must all be in the name or the code. */
  search?: string;
  /** Also fabrics marked «не використовується». */
  all?: boolean;
  table?: boolean;
}

/**
 * `brevi fabrics list`: the fabrics of «Довідники → Тканини» (GET /api/reference/fabrics), the same
 * rows and rights as the admin page.
 */
export async function listFabrics(
  api: ApiClient,
  options: FabricsListOptions,
): Promise<CommandResult> {
  const { data, error, response } = await api.GET('/api/reference/fabrics');
  if (!data) return apiFailure(response.status, error);

  const words = (options.search ?? '').toLowerCase().split(/\s+/).filter(Boolean);
  const rows = data
    .filter((fabric) => options.all || fabric.isActive)
    .filter((fabric) => {
      const text = `${fabric.name} ${fabric.code ?? ''}`.toLowerCase();
      return words.every((word) => text.includes(word));
    })
    .map((fabric) => ({
      id: fabric.id,
      code: fabric.code,
      name: fabric.name,
      price: fabric.price,
      supplier: fabric.providerName,
      priceUpdatedAt: fabric.priceUpdatedAt,
      active: fabric.isActive,
    }));

  return options.table ? printTable(rows) : printJson(rows);
}
