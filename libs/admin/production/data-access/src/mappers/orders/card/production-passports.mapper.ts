import {
  boolean,
  integer,
  list,
  nonEmptyText,
  nullableInteger,
  nullableText,
  record,
} from '../../../validators/production-response';

import type { ItemPassportInfo } from '@admin/production/model';

/** The passports of an order, item by item; a model without one comes with `hasPassport` false. */
export function mapProductionOrderPassports(value: unknown): ItemPassportInfo[] {
  const row = record(value, 'паспорти завдання');
  return list(row['items'], 'паспорти позицій').map((item) => {
    const x = record(item, 'паспорт позиції');
    return {
      itemId: integer(x['itemId'], 'id позиції', 1),
      position: integer(x['position'], 'номер позиції', 1),
      modelCode: nullableText(x['modelCode'], 'код моделі'),
      modelName: nonEmptyText(x['modelName'], 'модель'),
      hasPassport: boolean(x['hasPassport'], 'є паспорт'),
      fileName: nullableText(x['fileName'], 'файл паспорта'),
      pageCount: nullableInteger(x['pageCount'], 'сторінок паспорта', 1),
    };
  });
}
