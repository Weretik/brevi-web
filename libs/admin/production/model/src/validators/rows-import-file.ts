import type { ImportFileResult } from './production-import-file';
import type { PayrollPaymentImportFile } from '../entities/people/payroll';
import type { ProductionWorkImportFile } from '../entities/work/production-work';

/**
 * A transfer file of the old «Цех» that is one object with `rows`.
 * Only the shape is checked here; the server matches every row in the preview.
 */
function parseRowsFile(text: string, empty: string): ImportFileResult<{ rows: unknown[] }> {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return { rows: [], error: 'Файл не схожий на JSON.' };
  }
  const rows = ((value ?? {}) as Record<string, unknown>)['rows'];
  if (!Array.isArray(rows)) return { rows: [], error: 'Потрібен список rows.' };
  if (rows.length === 0) return { rows: [], error: empty };
  return { rows: [{ rows }], error: null };
}

/** production-work.json: the work records. */
export const parseProductionWorkImportFile = (
  text: string,
): ImportFileResult<ProductionWorkImportFile> =>
  parseRowsFile(text, 'У файлі немає записів роботи.');

/** payroll-payments.json: the payments made in the old «Цех» (PRD-D79). */
export const parsePayrollPaymentImportFile = (
  text: string,
): ImportFileResult<PayrollPaymentImportFile> => parseRowsFile(text, 'У файлі немає виплат.');
