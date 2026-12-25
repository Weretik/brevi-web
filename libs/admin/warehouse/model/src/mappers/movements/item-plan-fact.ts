import { formatMeters } from '../format/warehouse-format';

import type {
  FabricPlanPart,
  ItemFabric,
  ItemOutsideFabric,
} from '../../entities/issues/item-fabric';

export interface PlanFactState {
  text: string;
  tone: 'none' | 'ok' | 'over';
}

const round = (value: number) => Math.round(value * 100) / 100;

const isInstead = (part: FabricPlanPart, row: ItemOutsideFabric) =>
  row.planFabricCode === part.fabricCode &&
  row.planColorKey === part.colorKey &&
  row.layer === part.layer;

/** Whether what was written off for a planned part matches its plan, in words. */
export function planFactState(
  part: FabricPlanPart,
  outside: readonly ItemOutsideFabric[] = [],
): PlanFactState {
  if (part.overuse > 0)
    return { text: `Понад план на ${formatMeters(part.overuse)}`, tone: 'over' };
  if (part.issued === 0)
    return {
      text: outside.some((row) => isInstead(part, row))
        ? 'Замінено іншою тканиною'
        : 'Ще не списано',
      tone: 'none',
    };
  const less = round(part.planned - part.consumed);
  return less > 0
    ? { text: `Менше плану на ${formatMeters(less)}`, tone: 'none' }
    : { text: 'Точно за планом', tone: 'ok' };
}

/** «Заміна» or a fabric beyond the plan, with the metres the replaced plan had no room for. */
export function outsideState(row: ItemOutsideFabric, plan: readonly FabricPlanPart[]) {
  if (!row.replaces) return { text: 'Немає в плані', tone: 'none' } as const;
  const part = plan.find((x) => isInstead(x, row));
  const instead = part ? `Заміна: замість ${part.fabricCode} · ${part.color}` : 'Заміна';
  return row.overuse > 0
    ? ({ text: `${instead}. Понад план на ${formatMeters(row.overuse)}`, tone: 'over' } as const)
    : ({ text: instead, tone: 'none' } as const);
}

/** Metres used for the plan (the planned fabrics and their replacements), and of everything else. */
export function factTotals(card: Pick<ItemFabric, 'plan' | 'outside'>) {
  const sum = (rows: readonly { consumed: number }[]) =>
    round(rows.reduce((total, row) => total + row.consumed, 0));
  return {
    planned: sum([...card.plan, ...card.outside.filter((x) => x.replaces)]),
    unplanned: sum(card.outside.filter((x) => !x.replaces)),
  };
}
