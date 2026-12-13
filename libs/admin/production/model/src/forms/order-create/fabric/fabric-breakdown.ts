import { parseQuantity } from '../../orders/production-item-form';

import type { FabricNormValues } from '../../../entities/norms/fabric-norm';
import type { ProductionItemFormValues } from '../../orders/production-item-form';

export interface FabricBreakdownRow {
  /** The colour as typed, empty when none is picked yet. */
  color: string;
  /** «Сірий (основний)», «Зелений (додатковий 1)». */
  label: string;
  /** Norm for one piece, in metres; null when the norm has no value for this part. */
  perItem: number | null;
  /** Norm times the quantity, rounded to 0.01 m. */
  meters: number | null;
}

export interface FabricBreakdown {
  rows: FabricBreakdownRow[];
  quantity: number;
  /** Null when no part has a norm. */
  total: number | null;
}

const round = (value: number) => Math.round(value * 100) / 100;

function normParts(norm: FabricNormValues, colors: number): (number | null)[] {
  if (colors === 1) return [norm.oneColor];
  if (colors === 2) return [norm.twoColorsMain, norm.twoColorsAdditional];
  return [norm.threeColorsMain, norm.threeColorsAdditional1, norm.threeColorsAdditional2];
}

/**
 * Planned fabric per colour: the norm part of each colour times the quantity. The total equals
 * plannedFabricMeters. Null without a norm or a valid quantity.
 */
export function fabricBreakdown(
  norm: FabricNormValues | null,
  values: Pick<ProductionItemFormValues, 'quantity' | 'mainColor' | 'additionalColors'>,
): FabricBreakdown | null {
  const quantity = parseQuantity(values.quantity);
  if (!norm || quantity === null) return null;
  const additional = values.additionalColors
    .map((x) => x.trim())
    .filter(Boolean)
    .slice(0, 2);
  const parts = normParts(norm, 1 + additional.length);
  const names = [values.mainColor.trim(), ...additional];
  const rows = parts.map((perItem, index) => ({
    color: names[index] ?? '',
    label: `${names[index] || 'Колір не обрано'} (${index === 0 ? 'основний' : `додатковий ${index}`})`,
    perItem,
    meters: perItem === null ? null : round(perItem * quantity),
  }));
  const known = parts.filter((x): x is number => x !== null);
  return {
    rows,
    quantity,
    total: known.length === 0 ? null : round(known.reduce((a, b) => a + b, 0) * quantity),
  };
}

/**
 * Planned fabric as the server counts it: the total of the breakdown, rounded to 0.01 m.
 * Null without a norm for that number of colours.
 */
export function plannedFabricMeters(
  norm: FabricNormValues | null,
  values: Pick<ProductionItemFormValues, 'quantity' | 'additionalColors'>,
): number | null {
  return fabricBreakdown(norm, { ...values, mainColor: '' })?.total ?? null;
}
