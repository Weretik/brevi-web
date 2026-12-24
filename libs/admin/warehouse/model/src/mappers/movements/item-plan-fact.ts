import { stockColorKey } from '../../queries/stock/fabric-stock-search';
import { formatMeters } from '../format/warehouse-format';

import type { FabricLayer, FabricPlanPart, ItemFabric } from '../../entities/issues/item-fabric';

export interface PlanFactState {
  text: string;
  tone: 'none' | 'ok' | 'over';
}

const planPairKey = (fabricCode: string, colorKey: string) => `${fabricCode}|${colorKey}`;

const round = (value: number) => Math.round(value * 100) / 100;

/** Whether what was written off for a planned part matches its plan, in words. */
export function planFactState(part: FabricPlanPart): PlanFactState {
  if (part.overuse > 0)
    return { text: `Понад план на ${formatMeters(part.overuse)}`, tone: 'over' };
  if (part.issued === 0) return { text: 'Ще не списано', tone: 'none' };
  const less = round(part.planned - part.consumed);
  return less > 0
    ? { text: `Менше плану на ${formatMeters(less)}`, tone: 'none' }
    : { text: 'Точно за планом', tone: 'ok' };
}

/** A fabric the item used that is no part of its plan, such as lining the norm does not know. */
export interface UnplannedFabric {
  fabricCode: string;
  color: string;
  layer: FabricLayer | null;
  issued: number;
  /** Returned of the pair; shown on its first row, because returns do not know the layer. */
  returned: number;
}

/** Used fabrics outside the plan, each pair and layer on its own, so they never mix with the planned ones. */
export function unplannedFabrics(card: Pick<ItemFabric, 'issues' | 'pairs'>): UnplannedFabric[] {
  const lines = card.issues.filter((x) => !x.isReversed).flatMap((x) => x.lines);
  const outside = lines.filter((x) => x.purpose === 'Additional' && x.meters > 0);
  const found = new Map<string, UnplannedFabric>();
  const seen = new Set(
    lines
      .filter((x) => x.purpose !== 'Additional')
      .map((x) => planPairKey(x.fabricCode, stockColorKey(x.color))),
  );
  for (const line of outside) {
    const pair = planPairKey(line.fabricCode, stockColorKey(line.color));
    const key = `${pair}|${line.layer ?? ''}`;
    const before = found.get(key);
    const returned = seen.has(pair)
      ? 0
      : (card.pairs.find((x) => planPairKey(x.fabricCode, x.colorKey) === pair)?.returned ?? 0);
    seen.add(pair);
    found.set(key, {
      fabricCode: line.fabricCode,
      color: line.color,
      layer: line.layer,
      issued: round((before?.issued ?? 0) + line.meters),
      returned: before?.returned ?? returned,
    });
  }
  return [...found.values()];
}

/** Metres used of the planned fabrics, and of everything else after returns. */
export function factTotals(card: Pick<ItemFabric, 'plan' | 'issued' | 'returned'>) {
  const planned = round(card.plan.reduce((sum, part) => sum + part.consumed, 0));
  return { planned, unplanned: Math.max(0, round(card.issued - card.returned - planned)) };
}
