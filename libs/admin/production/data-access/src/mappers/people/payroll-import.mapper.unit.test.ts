import { describe, expect, it } from 'vitest';

import { mapPayrollPaymentImportResult } from './payroll-import.mapper';

describe('mapPayrollPaymentImportResult', () => {
  it('shows each old payment with its month, date and amount', () => {
    const result = mapPayrollPaymentImportResult({
      dryRun: true,
      created: 1,
      unchanged: 0,
      errors: 1,
      lines: [
        {
          legacyId: '1',
          employeeName: 'Андреева',
          month: '2026-10',
          paidOn: '2026-10-15',
          amount: 400,
          action: 'created',
          error: null,
        },
        {
          legacyId: '2',
          employeeName: 'Невідома',
          month: '2026-10',
          paidOn: '2026-10-15',
          amount: 100,
          action: 'error',
          error: 'Працівника немає',
        },
      ],
    });

    expect(result.updated).toBe(0);
    expect(result.lines[0]).toEqual({
      key: 'Андреева',
      detail: 'за 2026-10 · 2026-10-15 · 400 грн',
      action: 'created',
      error: null,
    });
    expect(result.lines[1]?.error).toBe('Працівника немає');
  });
});
