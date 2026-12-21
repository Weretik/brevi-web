import {
  flag,
  identifier,
  items,
  nullableText,
  record,
  text,
} from '../../validators/customer-response';

import type { CustomerNames, LegalEntity } from '@admin/counterparties/model';

function mapLegalEntity(value: unknown): LegalEntity {
  const row = record(value);
  return {
    id: identifier(row['id']),
    name: text(row['name']),
    taxCode: nullableText(row['taxCode']),
    iban: nullableText(row['iban']),
    address: nullableText(row['address']),
    isPrimary: flag(row['isPrimary']),
  };
}

/** `GET …/customers/{id}/names`: «Юридичні особи та назви» (CP-004). */
export function mapCustomerNames(value: unknown): CustomerNames {
  const row = record(value);
  return {
    legalEntities: items(row['legalEntities']).map(mapLegalEntity),
    aliases: items(row['aliases']).map((item) => {
      const alias = record(item);
      return { id: identifier(alias['id']), name: text(alias['name']) };
    }),
  };
}
