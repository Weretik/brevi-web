import {
  flag,
  identifier,
  integer,
  items,
  nullableText,
  record,
  text,
} from '../../validators/customer-response';

import type { CustomerSummary } from '@admin/counterparties/model';

export function mapCustomerSummary(value: unknown): CustomerSummary {
  const row = record(value);
  if (row['kind'] !== 'person' && row['kind'] !== 'organization')
    throw new Error('Невідомий тип клієнта.');
  const updatedAt = text(row['updatedAt']);
  if (!Number.isFinite(Date.parse(updatedAt))) throw new Error('Некоректна дата зміни клієнта.');
  return {
    publicId: identifier(row['publicId']),
    kind: row['kind'],
    displayName: text(row['displayName']),
    legalName: nullableText(row['legalName']),
    taxIdentity: nullableText(row['taxIdentity']),
    ownerId: integer(row['ownerId']),
    active: flag(row['active']),
    revision: integer(row['revision']),
    updatedAt,
    // List-only fields; the detail response leaves them out.
    keepinCrmId: row['keepinCrmId'] === undefined ? null : nullableText(row['keepinCrmId']),
    contactName: row['contactName'] === undefined ? null : nullableText(row['contactName']),
    phones:
      row['phones'] === undefined || row['phones'] === null ? [] : items(row['phones']).map(text),
    keepinSyncedAt: syncTime(row['keepinSyncedAt']),
    activityType: optionalText(row['activityType']),
    employeeCount: optionalText(row['employeeCount']),
    responsibleName: optionalText(row['responsibleName']),
  };
}

function optionalText(value: unknown): string | null {
  return value === undefined ? null : nullableText(value);
}

function syncTime(value: unknown): string | null {
  if (value === undefined || value === null) return null;
  const time = text(value);
  if (!Number.isFinite(Date.parse(time))) throw new Error('Некоректний час оновлення з KeepinCRM.');
  return time;
}
