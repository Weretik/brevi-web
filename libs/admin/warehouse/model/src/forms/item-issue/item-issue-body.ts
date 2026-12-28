import { issueLinePair, issueLinePart } from './item-issue-form';
import { parseStockMeters, parseWriteOffProducts } from '../../validators/stock-operation-rules';

import type { ItemIssueFormValues } from './item-issue-form';
import type { CreateItemIssueBody, ItemFabric } from '../../entities/issues/item-fabric';
import type { FabricStockFabric } from '../../entities/stock/fabric-stock';

/**
 * «Фактична витрата» as one package: no cut count, every row on its own day, the package on the
 * earliest one. Null while a row has no held pair.
 */
export function itemIssueBody(
  values: ItemIssueFormValues,
  card: ItemFabric,
  fabrics: readonly FabricStockFabric[],
  operationId: string,
): CreateItemIssueBody | null {
  const lines: CreateItemIssueBody['lines'] = [];
  for (const line of values.lines) {
    const pair = issueLinePair(line, fabrics);
    if (!pair) return null;
    const part = issueLinePart(line, card);
    lines.push({
      fabricCode: pair.fabric.fabricCode,
      color: pair.color.color,
      expectedVersion: pair.color.version,
      meters: parseStockMeters(line.meters) ?? 0,
      planFabricCode: part?.fabricCode ?? null,
      planColorKey: part?.colorKey ?? null,
      layer: part ? null : line.layer,
      note: line.note.trim() || null,
      usedOn: line.usedOn,
    });
  }
  const days = lines.map((x) => x.usedOn).sort();
  return {
    operationId,
    orderVersion: card.orderVersion,
    planVersion: card.planVersion,
    issuedOn: days[0] ?? '',
    issuedQuantity: null,
    usedProducts: parseWriteOffProducts(values.products, card.quantity),
    note: values.note.trim() || null,
    lines,
  };
}
