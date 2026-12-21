import { mapCustomerSummary } from './customer-summary.mapper';
import {
  flag,
  identifier,
  integer,
  items,
  nullableText,
  record,
  text,
} from '../../validators/customer-response';

import type { CustomerChannel, CustomerDetail } from '@admin/counterparties/model';

export function mapCustomerDetail(value: unknown): CustomerDetail {
  const row = record(value);
  const customer = mapCustomerSummary(row);
  const mapped: CustomerDetail = {
    ...customer,
    canEdit: flag(row['canEdit']),
    canMerge: flag(row['canMerge']),
    contacts: items(row['contacts']).map((value) => {
      const contact = record(value);
      return {
        publicId: identifier(contact['publicId']),
        name: text(contact['name']),
        position: nullableText(contact['position']),
        active: flag(contact['active']),
        isPrimary: flag(contact['isPrimary']),
        channels: items(contact['channels']).map((value) => {
          const channel = record(value);
          if (channel['kind'] !== 'email' && channel['kind'] !== 'phone')
            throw new Error('Невідомий канал контакту.');
          return { kind: channel['kind'], value: text(channel['value']) } satisfies CustomerChannel;
        }),
      };
    }),
    externalIdentities: items(row['externalIdentities']).map((value) => {
      const identity = record(value);
      return {
        source: text(identity['source']),
        type: text(identity['type']),
        externalId: text(identity['externalId']),
      };
    }),
    createdAt: text(row['createdAt']),
    // Optional for a backend that does not send it yet.
    responsibleUserId:
      row['responsibleUserId'] === undefined || row['responsibleUserId'] === null
        ? null
        : integer(row['responsibleUserId']),
  };
  return mapped;
}
