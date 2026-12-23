import { issueLineFor } from './item-issue-form';
import { FABRIC_ISSUE_MAX_LINES } from '../../entities/issues/item-fabric';
import { spentOutsidePlan } from '../../mappers/movements/item-plan-fact';

import type { ItemIssueFormValues } from './item-issue-form';
import type { FabricPlanPart, ItemFabric } from '../../entities/issues/item-fabric';
import type { FabricStockFabric } from '../../entities/stock/fabric-stock';

export interface PlanTransferPart {
  part: FabricPlanPart;
  meters: number;
}

/**
 * What «Перенести план у витрату» may still spend: the metres of the plan no issue covered, less the
 * same fabric and colour already written off as «Додаткова», so nothing is spent twice.
 */
export function planLeftToTransfer(
  card: Pick<ItemFabric, 'plan' | 'issues'>,
  fabrics: readonly FabricStockFabric[] = [],
): PlanTransferPart[] {
  return card.plan
    .map((part) => ({
      part,
      meters: Math.round((part.missing - spentOutsidePlan(part, card, fabrics)) * 100) / 100,
    }))
    .filter((x) => x.part.missing > 0 && x.meters > 0);
}

/** The rows of «Фактична витрата» filled from the plan; the person checks and corrects them. */
export function createPlanTransferValues(
  card: ItemFabric,
  fabrics: readonly FabricStockFabric[],
  today: string,
): ItemIssueFormValues {
  const lines = planLeftToTransfer(card, fabrics)
    .slice(0, FABRIC_ISSUE_MAX_LINES)
    .map(({ part, meters }) => ({
      ...issueLineFor(part, fabrics, today),
      meters: String(meters).replace('.', ','),
    }));
  return { note: '', lines };
}
