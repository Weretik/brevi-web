import { applicationText } from './format-application';
import { formatSheetAmount } from './sheet-format';
import { itemApplicationKindLabels } from '../entities/orders/production-order-applications';

import type { ProductionItem } from '../entities/orders/production-order';

export interface SheetCompositionRow {
  purpose: string;
  material: string;
  norm: string;
  plan: string;
}

/** The rows of «Збережена комплектація»: the purpose, «код назва колір», the norm per garment and the plan. */
export const compositionRows = (item: ProductionItem): SheetCompositionRow[] =>
  (item.description?.composition ?? []).map((row) => ({
    purpose: row.purpose,
    material: [row.materialCode, row.materialName, row.color].filter(Boolean).join(' ') || '—',
    norm: formatSheetAmount(row.normPerItem, row.unit),
    plan: formatSheetAmount(row.plan, row.unit),
  }));

/** The remarks printed in red under the composition: unconfirmed composition and a past «Термін виконання». */
export function sheetRemarks(item: ProductionItem, today: string): string[] {
  const remarks: string[] = [];
  if (!item.description?.compositionConfirmed)
    remarks.push('Склад збереженого КП не підтверджено.');
  if (item.dueDate < today) remarks.push('Термін виконання минув.');
  return remarks;
}

export interface SheetApplicationRow {
  logo: string;
  kind: string;
}

/** «Логотип» and «Вид нанесення» of each application; one empty row when the item has none. */
export const applicationRows = (item: ProductionItem): SheetApplicationRow[] =>
  item.applications.length === 0
    ? [{ logo: '—', kind: '—' }]
    : item.applications.map((x) => ({
        logo: [x.embroideryNumber, x.description].filter(Boolean).join(' — ') || applicationText(x),
        kind: [itemApplicationKindLabels[x.kind], x.place].filter(Boolean).join(' · '),
      }));
