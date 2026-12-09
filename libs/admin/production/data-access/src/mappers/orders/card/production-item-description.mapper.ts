import {
  boolean,
  list,
  nonEmptyText,
  nullableNumber,
  nullableText,
  oneOf,
  record,
  text,
} from '../../../validators/production-response';

import type { ItemCompositionRow, ItemDescription } from '@admin/production/model';

const units = ['Metre', 'Piece', 'Service', 'Kilogram'] as const;

function mapCompositionRow(value: unknown): ItemCompositionRow {
  const row = record(value, 'рядок комплектації');
  return {
    purpose: nonEmptyText(row['purpose'], 'призначення матеріалу'),
    materialCode: nullableText(row['materialCode'], 'код матеріалу'),
    materialName: nullableText(row['materialName'], 'матеріал'),
    color: nullableText(row['color'], 'колір матеріалу'),
    normPerItem: nullableNumber(row['normPerItem'], 'норма на одиницю'),
    plan: nullableNumber(row['plan'], 'план матеріалу'),
    unit: oneOf(row['unit'], units, 'одиниця'),
  };
}

/** «Опис» of an item; null for an item that the backend has no description for (an old order). */
export function mapItemDescription(value: unknown): ItemDescription | null {
  if (value === null || value === undefined) return null;
  const row = record(value, 'опис позиції');
  return {
    category: text(row['category'], 'категорія'),
    season: nullableText(row['season'], 'сезон'),
    fabricComposition: nullableText(row['fabricComposition'], 'склад тканини'),
    fabricDensity: nullableText(row['fabricDensity'], 'щільність тканини'),
    compositionConfirmed: boolean(row['compositionConfirmed'], 'комплектацію підтверджено'),
    composition: list(row['composition'], 'комплектація').map(mapCompositionRow),
  };
}
