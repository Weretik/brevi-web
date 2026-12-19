import type { CustomerKeepinSyncResult } from '../../entities/parties/customer-keepin-sync-result';
import type { CustomerSummary } from '../../entities/parties/customer-summary';

/** One line for the notice after «Оновити з KeepinCRM». */
export function describeCustomerKeepinSync(result: CustomerKeepinSyncResult): string {
  const summary =
    `Оновлено з KeepinCRM: отримано ${result.received}, нових ${result.created}, ` +
    `оновлено ${result.updated}, без змін ${result.unchanged}.`;
  const kept = result.keptBreviEdits
    ? ` Залишено зміни, зроблені в Brevi: ${result.keptBreviEdits}.`
    : '';
  const missing = result.deactivated.length
    ? ` Немає в KeepinCRM (позначені як не використовуються): ${result.deactivated.join(', ')}.`
    : '';
  return summary + kept + missing;
}

/** Latest KeepinCRM sync time among the listed clients, for the tab subtitle. */
export function lastCustomerKeepinSync(rows: readonly CustomerSummary[]): string | null {
  return rows.reduce<string | null>(
    (latest, row) =>
      row.keepinSyncedAt && (!latest || Date.parse(row.keepinSyncedAt) > Date.parse(latest))
        ? row.keepinSyncedAt
        : latest,
    null,
  );
}
