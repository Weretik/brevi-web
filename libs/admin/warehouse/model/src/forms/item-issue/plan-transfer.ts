import { issueLineFor, planPartKey } from './item-issue-form';
import { FABRIC_ISSUE_MAX_LINES } from '../../entities/issues/item-fabric';

import type { ItemIssueFormValues } from './item-issue-form';
import type { FabricPlanPart, ItemFabric } from '../../entities/issues/item-fabric';
import type { FabricStockFabric } from '../../entities/stock/fabric-stock';

export interface PlanTransferPart {
  part: FabricPlanPart;
  meters: number;
}

/** What «Перенести план у витрату» may still spend: the metres of each part not written off yet (WH-D77). */
export const planLeftToTransfer = (card: Pick<ItemFabric, 'plan'>): PlanTransferPart[] =>
  card.plan.filter((part) => part.missing > 0).map((part) => ({ part, meters: part.missing }));

/** The rows of «Фактична витрата» filled from the plan; the person checks and corrects them. */
export function createPlanTransferValues(
  card: ItemFabric,
  fabrics: readonly FabricStockFabric[],
  today: string,
): ItemIssueFormValues {
  const lines = planLeftToTransfer(card)
    .slice(0, FABRIC_ISSUE_MAX_LINES)
    .map(({ part, meters }) => ({
      ...issueLineFor(part, fabrics, today),
      partKey: planPartKey(part),
      meters: String(meters).replace('.', ','),
    }));
  return { products: '', note: '', lines };
}
