import type { TasksImportResult } from '../entities/tasks-import';

/** The result line after «Оновити з KeepinCRM»: every count, so nothing the import skipped is hidden. */
export function describeTasksImport(result: TasksImportResult): string {
  return (
    `Отримано ${result.received}: додано ${result.added}, оновлено ${result.updated}, ` +
    `без змін ${result.unchanged}, змінені в Brevi ${result.changedInBrevi}, ` +
    `старі виконані пропущено ${result.oldCompletedSkipped}, ` +
    `виконавця не знайдено ${result.assigneeNotFound}, ` +
    `прив'язано до клієнтів ${result.linkedToCustomer}, до лідів ${result.linkedToLead}.` +
    describeSkipped(result.skipped)
  );
}

function describeSkipped(skipped: readonly string[]): string {
  if (skipped.length === 0) return '';
  const shown = skipped.slice(0, 3).join('; ');
  const rest = skipped.length - 3;
  return ` Не імпортовано ${skipped.length}: ${shown}${rest > 0 ? ` і ще ${rest}` : ''}.`;
}
