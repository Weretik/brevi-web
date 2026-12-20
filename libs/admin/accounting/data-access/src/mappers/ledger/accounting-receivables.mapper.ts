import {
  date,
  integer,
  nullableDateTime,
  nullableText,
  record,
  text,
} from '../../validators/accounting-response';

import type {
  CustomerOpeningBalance,
  CustomerSettlement,
  ReceivablesPolicy,
} from '@admin/accounting/model';

const nullableDate = (value: unknown, what: string): string | null =>
  value === null || value === undefined ? null : date(value, what);

export function mapReceivablesPolicy(value: unknown): ReceivablesPolicy {
  const row = record(value, 'дата початку обліку боргів');
  return {
    startDate: nullableDate(row['startDate'], 'дата початку обліку'),
    version: integer(row['version'], 'версія'),
    changedBy: nullableText(row['changedBy'], 'хто змінив'),
    changedAt: nullableDateTime(row['changedAt'], 'коли змінено'),
  };
}

export function mapCustomerOpeningBalance(value: unknown): CustomerOpeningBalance {
  const row = record(value, 'початковий борг');
  return {
    customerId: text(row['customerId'], 'id клієнта'),
    amountMinor: integer(row['amountMinor'], 'сума початкового боргу'),
    comment: nullableText(row['comment'], 'коментар'),
    enteredBy: nullableText(row['enteredBy'], 'хто вніс'),
    enteredAt: nullableDateTime(row['enteredAt'], 'коли внесено'),
    version: integer(row['version'], 'версія'),
  };
}

export function mapCustomerSettlement(value: unknown): CustomerSettlement {
  const row = record(value, 'взаєморозрахунки');
  return {
    startDate: nullableDate(row['startDate'], 'дата початку обліку'),
    openingBalance: mapCustomerOpeningBalance(row['openingBalance']),
    dealCount: integer(row['dealCount'], 'кількість угод'),
    dealsMinor: integer(row['dealsMinor'], 'сума угод'),
    paidMinor: integer(row['paidMinor'], 'оплачено'),
    remainderMinor: integer(row['remainderMinor'], 'залишок'),
    leftOutDealCount: integer(row['leftOutDealCount'], 'угоди до дати'),
    leftOutDealsMinor: integer(row['leftOutDealsMinor'], 'сума угод до дати'),
  };
}
