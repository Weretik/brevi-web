import {
  boolean,
  day,
  decimal,
  integer,
  list,
  nonEmptyText,
  nullableText,
  oneOf,
  record,
  text,
} from '../../validators/production-response';

import type { ProductionImportResult } from '@admin/production/model';

/** «Імпорт виплат»: each old payment with its month, date and amount (PRD-D79). */
export function mapPayrollPaymentImportResult(value: unknown): ProductionImportResult {
  const row = record(value, 'результат імпорту');
  return {
    dryRun: boolean(row['dryRun'], 'перегляд'),
    created: integer(row['created'], 'додано'),
    updated: 0,
    unchanged: integer(row['unchanged'], 'без змін'),
    errors: integer(row['errors'], 'помилки'),
    lines: list(row['lines'], 'рядки імпорту').map((item) => {
      const line = record(item, 'рядок імпорту');
      const paidOn = day(line['paidOn'], 'дата виплати');
      return {
        key: nonEmptyText(line['employeeName'], 'працівник'),
        detail: `за ${text(line['month'], 'місяць')} · ${paidOn} · ${decimal(line['amount'], 'сума')} грн`,
        action: oneOf(line['action'], ['created', 'unchanged', 'error'] as const, 'дія імпорту'),
        error: nullableText(line['error'], 'помилка'),
      };
    }),
  };
}
