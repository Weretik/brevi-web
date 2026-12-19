import { formatSheetAmount } from './sheet-format';
import { itemApplicationKindLabels } from '../entities/orders/production-order-applications';

import type { ProductionItem } from '../entities/orders/production-order';

export interface SheetCompositionRow {
  purpose: string;
  material: string;
  norm: string;
  plan: string;
}

/**
 * The rows of «Збережена комплектація» as on the sample Ц-00083: the purpose, «код · назва» with the colour on the
 * next line, «1,51 м на виріб» and the plan, one row per colour and layer (top, insulation, lining), with units.
 */
export const compositionRows = (item: ProductionItem): SheetCompositionRow[] =>
  (item.description?.composition ?? []).map((row) => {
    const name = [row.materialCode, row.materialName].filter(Boolean).join(' · ');
    return {
      purpose: row.purpose,
      material: [name, row.color].filter(Boolean).join('\n') || '—',
      norm:
        row.normPerItem === null ? '—' : `${formatSheetAmount(row.normPerItem, row.unit)} на виріб`,
      plan: formatSheetAmount(row.plan, row.unit),
    };
  });

/**
 * The red remark under the fabric table when the saved КП composition is not confirmed. A past «Термін виконання»
 * is a warning of the screen only and is not printed on the workshop form.
 */
export const sheetRemarks = (item: ProductionItem): string[] =>
  item.description?.compositionConfirmed ? [] : ['Склад збереженого КП не підтверджено.'];

export interface SheetApplicationRow {
  logo: string;
  kind: string;
}

/**
 * «Логотип» and «Вид нанесення» of each application exactly as saved: the logo is the embroidery number and the
 * description, the kind is «Друк · Кишеня · Білий» (kind, place, colour); one «Не зазначено» row when there is none.
 */
export const applicationRows = (item: ProductionItem): SheetApplicationRow[] =>
  item.applications.length === 0
    ? [{ logo: '', kind: 'Не зазначено' }]
    : item.applications.map((x) => ({
        logo: [x.embroideryNumber, x.description?.trim()].filter(Boolean).join(' — '),
        kind: [itemApplicationKindLabels[x.kind], x.place?.trim(), x.color?.trim()]
          .filter(Boolean)
          .join(' · '),
      }));
