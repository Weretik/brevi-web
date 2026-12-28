import { issueLinePair, planPartKey } from './item-issue-form';
import { parseStockMeters, parseWriteOffProducts } from '../../validators/stock-operation-rules';

import type { ItemIssueFormValues, ItemIssueLineValues } from './item-issue-form';
import type { FabricLayer, FabricPlanPart, ItemFabric } from '../../entities/issues/item-fabric';
import type { FabricStockFabric } from '../../entities/stock/fabric-stock';

/** A planned fabric and colour against the plan of the products of one write-off (WH-D78). */
export interface WriteOffPlanRow {
  fabricCode: string;
  color: string;
  colorKey: string;
  layer: FabricLayer;
  /** The saved plan of the part for these products only. */
  plan: number;
  /** Null while no metres of this very fabric and colour are entered: that is not an economy. */
  actual: number | null;
  /** Fact minus plan; positive is overspending. */
  difference: number | null;
}

const round = (value: number) => Math.round(value * 100) / 100;

/** P × n / N in hundredths, half up, exactly as the server counts it. */
export function writeOffShare(planned: number, products: number, quantity: number): number {
  const all = Math.max(1, quantity);
  return Math.floor((Math.round(planned * 100) * products * 2 + all) / (2 * all)) / 100;
}

function isOwn(
  line: ItemIssueLineValues,
  part: FabricPlanPart,
  fabrics: readonly FabricStockFabric[],
) {
  const pair = issueLinePair(line, fabrics);
  if (!pair || pair.color.colorKey !== part.colorKey) return false;
  if (!pair.fabric.codes.includes(part.fabricCode) && pair.fabric.fabricCode !== part.fabricCode)
    return false;
  return line.partKey === null ? line.layer === part.layer : line.partKey === planPartKey(part);
}

/** Every planned part for the products of this write-off; empty until their number is right. */
export function writeOffPlan(
  values: ItemIssueFormValues,
  card: Pick<ItemFabric, 'plan' | 'quantity'>,
  fabrics: readonly FabricStockFabric[],
): WriteOffPlanRow[] {
  const products = parseWriteOffProducts(values.products, card.quantity);
  if (products === null) return [];
  return card.plan.map((part) => {
    const entered = values.lines
      .filter((line) => isOwn(line, part, fabrics))
      .map((line) => parseStockMeters(line.meters) ?? 0)
      .filter((meters) => meters > 0);
    const plan = writeOffShare(part.planned, products, card.quantity);
    const actual = entered.length ? round(entered.reduce((sum, x) => sum + x, 0)) : null;
    const { fabricCode, color, colorKey, layer } = part;
    const difference = actual === null ? null : round(actual - plan);
    return { fabricCode, color, colorKey, layer, plan, actual, difference };
  });
}
