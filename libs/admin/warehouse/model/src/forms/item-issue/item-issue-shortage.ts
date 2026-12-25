import { issueLinePair, issueLinePart } from './item-issue-form';
import { formatMeters } from '../../mappers/format/warehouse-format';
import { parseStockMeters } from '../../validators/stock-operation-rules';

import type { ItemIssueFormValues, ItemIssueLineValues } from './item-issue-form';
import type { ItemFabric } from '../../entities/issues/item-fabric';
import type { FabricStockFabric } from '../../entities/stock/fabric-stock';

export interface ItemIssueShortage {
  /** «FAB-023|темно-сірий»: the pair the lines take from. */
  key: string;
  /** Lines that take from the pair; the warning stands under the first one. */
  lineKeys: string[];
  fabricCode: string;
  color: string;
  missing: number;
  held: number;
}

const hundredths = (value: number) => Math.round(value * 100) / 100;

/**
 * The pairs the entered metres exceed. The server never spends a pair below zero, so every such pair
 * blocks «Списати»; the metres of all lines of one pair are summed, as the server sums them.
 */
export function issueShortages(
  values: ItemIssueFormValues,
  fabrics: readonly FabricStockFabric[],
): ItemIssueShortage[] {
  const pairs = new Map<string, ItemIssueShortage & { asked: number }>();
  for (const line of values.lines) {
    const pair = issueLinePair(line, fabrics);
    const asked = parseStockMeters(line.meters);
    if (!pair || asked === null) continue;
    const key = `${pair.fabric.fabricCode}|${pair.color.colorKey}`;
    const row = pairs.get(key) ?? {
      key,
      lineKeys: [],
      fabricCode: pair.fabric.fabricCode,
      color: pair.color.color,
      missing: 0,
      held: Math.max(0, pair.color.meters),
      asked: 0,
    };
    row.lineKeys.push(line.key);
    row.asked = hundredths(row.asked + asked);
    pairs.set(key, row);
  }
  return [...pairs.values()]
    .filter((x) => x.asked > x.held)
    .map(({ asked, ...x }) => ({ ...x, missing: hundredths(asked - x.held) }));
}

/** «FAB-023 · Сірий: не вистачає 2 м, на складі 12 м.» and what the person can do about it. */
export const shortageText = (
  shortage: Pick<ItemIssueShortage, 'fabricCode' | 'color' | 'missing' | 'held'>,
) =>
  `${shortage.fabricCode} · ${shortage.color}: не вистачає ${formatMeters(shortage.missing)}, на складі ${formatMeters(shortage.held)}. Зменште метри, оберіть іншу тканину або спершу внесіть прихід.`;

/** The planned part of a row moved from the plan while the stock does not have its fabric and colour at all. */
export const missingPlanPart = (
  line: ItemIssueLineValues,
  card: ItemFabric,
  fabrics: readonly FabricStockFabric[],
) => (issueLinePair(line, fabrics) ? null : issueLinePart(line, card));
