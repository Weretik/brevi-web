import {
  boolean,
  dateTime,
  integer,
  list,
  nullableInteger,
  nullableText,
  oneOf,
  record,
  text,
} from '../../validators/production-response';

import type { ProductionTaskFile, ProductionTaskFilePage } from '@admin/production/model';

const kinds = ['Sizes', 'Application', 'Extra', 'Photo'] as const;

function mapFile(value: unknown): ProductionTaskFile {
  const row = record(value, 'файл завдання');
  return {
    id: integer(row['id'], 'id файлу', 1),
    orderId: integer(row['orderId'], 'id завдання', 1),
    orderNumber: integer(row['orderNumber'], 'номер завдання', 1),
    itemId: nullableInteger(row['itemId'], 'id позиції', 1),
    itemPosition: nullableInteger(row['itemPosition'], 'номер позиції', 1),
    itemName: nullableText(row['itemName'], 'модель позиції'),
    kind: oneOf(row['kind'], kinds, 'вид файлу'),
    name: text(row['name'], 'назва файлу'),
    contentType: text(row['contentType'], 'тип файлу'),
    bytes: integer(row['bytes'], 'розмір'),
    url: text(row['url'], 'адреса файлу'),
    isImage: boolean(row['isImage'], 'зображення'),
    isViewable: boolean(row['isViewable'], 'можна переглянути'),
    isOldLink: boolean(row['isOldLink'], 'старе посилання'),
    createdByName: text(row['createdByName'], 'хто додав'),
    createdAt: dateTime(row['createdAt'], 'коли додано'),
  };
}

/** «Файли виробничих завдань»: one server page of every task's files. */
export function mapProductionTaskFilePage(value: unknown): ProductionTaskFilePage {
  const page = record(value, 'файли завдань');
  return {
    page: integer(page['page'], 'сторінка', 1),
    pageSize: integer(page['pageSize'], 'розмір сторінки', 1),
    total: integer(page['total'], 'усього'),
    items: list(page['items'], 'файли').map(mapFile),
  };
}
