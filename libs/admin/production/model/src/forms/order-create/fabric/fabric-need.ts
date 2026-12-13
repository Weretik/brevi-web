import { fabricBreakdown } from './fabric-breakdown';
import { parseQuantity } from '../../orders/production-item-form';

import type { ProductionQuoteDraft } from '../../../entities/orders/production-order-inputs';
import type { ProductionItemFormValues } from '../../orders/production-item-form';

/** A КП item in the form, as far as the fabric need is concerned. */
interface NeedLine {
  quoteItemId: number;
  include: boolean;
  optionId: number | null;
  values: Pick<ProductionItemFormValues, 'quantity' | 'mainColor' | 'additionalColors'>;
}

/** One fabric in one colour that the whole task needs, summed over its items. */
export interface FabricNeed {
  /** The pair as the stock keys it: code and lower-cased colour. */
  key: string;
  fabricCode: string;
  fabricName: string;
  /** Empty for a lining, insulation or fleece: the model has no colour for it. */
  color: string;
  /** «Верх», «Підкладка», «Утеплювач» or «Фліс». */
  purpose: string;
  meters: number;
}

const round = (value: number) => Math.round(value * 100) / 100;
const colorKey = (color: string) => color.trim().replace(/\s+/g, ' ').toLowerCase();

/**
 * What the items of the task need of each fabric: the top fabric by colour from the norm of the model, every extra
 * fabric (lining, insulation, fleece) from the composition of the model. The same fabric in the same colour in
 * several items is one row.
 */
export function fabricNeeds(draft: ProductionQuoteDraft, lines: readonly NeedLine[]): FabricNeed[] {
  const rows = new Map<string, FabricNeed>();
  const add = (need: Omit<FabricNeed, 'key'>) => {
    const key = `${need.fabricCode.trim().toUpperCase()}|${colorKey(need.color)}`;
    const found = rows.get(key);
    rows.set(
      key,
      found ? { ...found, meters: round(found.meters + need.meters) } : { key, ...need },
    );
  };
  for (const line of lines) {
    const item = draft.items.find((x) => x.quoteItemId === line.quoteItemId);
    const option = item?.options.find((x) => x.optionId === line.optionId);
    const quantity = parseQuantity(line.values.quantity);
    if (!line.include || !item || !option || quantity === null) continue;
    if (option.fabricCode) {
      for (const row of fabricBreakdown(item.norm, line.values)?.rows ?? [])
        if (row.meters !== null && row.meters > 0 && row.color)
          add({
            fabricCode: option.fabricCode,
            fabricName: option.fabricName ?? option.fabricCode,
            color: row.color,
            purpose: 'Верх',
            meters: row.meters,
          });
    }
    for (const layer of option.layers)
      if (layer.code)
        add({
          fabricCode: layer.code,
          fabricName: layer.name ?? layer.code,
          color: '',
          purpose: layer.purpose,
          meters: round(layer.perItem * quantity),
        });
  }
  return [...rows.values()];
}
