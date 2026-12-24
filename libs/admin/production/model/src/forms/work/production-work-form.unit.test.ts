import { describe, expect, it } from 'vitest';

import {
  createProductionWorkValues,
  formatWorkMonth,
  parseWorkTarget,
  productionWorkBody,
  shiftWorkMonth,
  validateProductionWork,
  workCloseRefusal,
  workLeft,
  workLeftError,
} from './production-work-form';
import {
  parsePayrollPaymentImportFile,
  parseProductionWorkImportFile,
} from '../../validators/rows-import-file';

const today = '2026-11-05';

describe('production work form', () => {
  it('limits the plan unless the work is over plan with a reason', () => {
    const values = { ...createProductionWorkValues(today, '3:7'), employeeId: 2, quantity: '4' };
    expect(validateProductionWork(values, today, 3).quantity).toContain('3 шт.');
    expect(validateProductionWork({ ...values, overPlan: true }, today, 3)).toEqual({
      reason: 'Оберіть причину роботи понад план.',
    });
    const over = { ...values, overPlan: true, reason: 'Запас', comment: ' ' };
    expect(validateProductionWork(over, today, 3)).toEqual({});
    expect(productionWorkBody(over)).toEqual({
      employeeId: 2,
      kind: 'Sewing',
      quantity: 4,
      workDate: today,
      overPlan: true,
      reason: 'Запас',
      comment: null,
    });
  });

  it('says at once that the pieces do not fit in what is left', () => {
    const typed = (quantity: string, overPlan = false) => ({ quantity, overPlan });
    expect(workLeftError(typed('11'), 10)).toContain('Залишилось 10 шт.');
    expect(workLeftError(typed('10'), 10)).toBeNull();
    expect(workLeftError(typed(''), 0)).toBeNull();
    expect(workLeftError(typed('1'), 0)).toContain('вже все зроблено');
    expect(workLeftError(typed('11', true), 10)).toBeNull();
    expect(workLeftError(typed('11'), null)).toBeNull();
  });

  it('may not be closed while the pieces exceed what is left and are not marked', () => {
    expect(workCloseRefusal({ quantity: '11', overPlan: false }, 10)).toContain('виправте');
    expect(workCloseRefusal({ quantity: '11', overPlan: true }, 10)).toBeNull();
    expect(workCloseRefusal({ quantity: '', overPlan: false }, 0)).toBeNull();
  });

  it('refuses a future day, an empty target and a fraction', () => {
    const errors = validateProductionWork(
      { ...createProductionWorkValues('2026-11-06'), quantity: '1.5' },
      today,
      null,
    );
    expect(Object.keys(errors).sort()).toEqual(['employeeId', 'quantity', 'target', 'workDate']);
  });

  it('counts what is left and walks months', () => {
    expect(workLeft({ quantity: 5, sewn: 2, cut: 6 }, 'Sewing')).toBe(3);
    expect(workLeft({ quantity: 5, sewn: 2, cut: 6 }, 'Cutting')).toBe(0);
    expect(parseWorkTarget('3:7')).toEqual({ orderId: 3, itemId: 7 });
    expect(parseWorkTarget('')).toBeNull();
    expect(shiftWorkMonth('2026-01', -1)).toBe('2025-12');
    expect(formatWorkMonth('2026-11')).toBe('Листопад 2026');
  });

  it('reads the transfer file', () => {
    expect(parseProductionWorkImportFile('{"rows":[{}]}')).toEqual({
      rows: [{ rows: [{}] }],
      error: null,
    });
    expect(parseProductionWorkImportFile('[]').error).toBe('Потрібен список rows.');
  });

  it('reads the old payments file', () => {
    expect(parsePayrollPaymentImportFile('{"rows":[{"legacyId":"1"}]}').rows).toHaveLength(1);
    expect(parsePayrollPaymentImportFile('{"rows":[]}').error).toBe('У файлі немає виплат.');
    expect(parsePayrollPaymentImportFile('ні').error).toBe('Файл не схожий на JSON.');
  });
});
