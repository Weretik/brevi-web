import { stockColorKey } from '../../queries/stock/fabric-stock-search';
import { formatMeters } from '../format/warehouse-format';

import type { FabricPlanPart, ItemFabric } from '../../entities/issues/item-fabric';
import type { FabricStockFabric } from '../../entities/stock/fabric-stock';

/**
 * Metres of the planned fabric and colour written off as «Додаткова», without naming the plan part:
 * they do not lift its booking. `fabrics` adds the other codes of the same fabric.
 */
export function spentOutsidePlan(
  part: Pick<FabricPlanPart, 'fabricCode' | 'colorKey' | 'stockId' | 'returned'>,
  card: Pick<ItemFabric, 'issues'>,
  fabrics: readonly FabricStockFabric[] = [],
): number {
  const codes = fabrics.find((x) => x.codes.includes(part.fabricCode))?.codes ?? [part.fabricCode];
  const spent = card.issues
    .filter((issue) => !issue.isReversed)
    .flatMap((issue) => issue.lines)
    .filter((line) => line.purpose === 'Additional')
    .flatMap((line) => line.movements)
    .filter(
      (x) =>
        !x.isVoided &&
        (x.stockId === part.stockId ||
          (codes.includes(x.fabricCode) && stockColorKey(x.color) === part.colorKey)),
    )
    .reduce((sum, x) => sum + x.meters, 0);
  return Math.max(0, Math.round((spent - part.returned) * 100) / 100);
}

export interface PlanFactState {
  text: string;
  tone: 'none' | 'ok' | 'over';
}

/** Whether what was written off for a planned part matches its plan, in words. */
export function planFactState(
  part: FabricPlanPart,
  card: Pick<ItemFabric, 'issues'>,
): PlanFactState {
  const outside = spentOutsidePlan(part, card);
  if (part.overuse > 0)
    return { text: `Понад план на ${formatMeters(part.overuse)}`, tone: 'over' };
  if (part.issued === 0 && outside === 0) return { text: 'Ще не списано', tone: 'none' };
  if (outside > 0)
    return {
      text: `${part.issued > 0 ? 'Ще списано' : 'Списано'} поза планом ${formatMeters(outside)}`,
      tone: 'none',
    };
  const less = Math.round((part.planned - part.consumed) * 100) / 100;
  return less > 0
    ? { text: `Менше плану на ${formatMeters(less)}`, tone: 'none' }
    : { text: 'Точно за планом', tone: 'ok' };
}
