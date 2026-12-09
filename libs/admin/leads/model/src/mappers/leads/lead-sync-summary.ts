import type { LeadSyncResult } from '../../entities/lead-stats';

const part = (count: number, label: string) => (count ? `, ${label} ${count}` : '');

/** The notice after «Синхронізувати зараз»: what the sheet gave, then what KeepinCRM gave or why it did not. */
export function leadSyncSummary(result: LeadSyncResult): string {
  const sheet =
    `Таблицю прочитано: рядків ${result.rows}, нових ${result.added}, оновлено ${result.updated}` +
    part(result.gone, 'зникло') +
    part(result.skipped, 'пропущено') +
    part(result.duplicates, 'повторів підприємств');
  const keepin = result.keepin;
  if (!keepin) return `${sheet}.`;
  if (keepin.error) return `${sheet}. KeepinCRM не прочитано: ${keepin.error}`;
  return (
    `${sheet}. KeepinCRM: отримано ${keepin.received}, нових ${keepin.added}` +
    part(keepin.linked, 'пов’язано з таблицею') +
    part(keepin.updated, 'оновлено') +
    part(keepin.skipped, 'пропущено') +
    '.'
  );
}
