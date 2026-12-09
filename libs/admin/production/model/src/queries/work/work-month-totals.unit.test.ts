import { describe, expect, it } from 'vitest';

import { workMonthTotals, workMonthTotalsText, workPay } from './work-month-totals';

const row = (workDate: string, quantity: number, rate: number, isVoided = false) =>
  ({
    workDate,
    quantity,
    rate,
    isVoided,
  }) as Parameters<typeof workMonthTotals>[0][number];

describe('workMonthTotals', () => {
  it('sums pieces and salary per month, oldest first, skipping cancelled records', () => {
    const totals = workMonthTotals([
      row('2026-11-03', 10, 39.243),
      row('2026-10-20', 7, 37.37),
      row('2026-11-09', 5, 100, true),
      row('2026-10-02', 0, 50),
    ]);
    expect(totals.map((x) => [x.month, x.label, x.quantity])).toEqual([
      ['2026-10', 'жовтень', 7],
      ['2026-11', 'листопад', 10],
    ]);
    expect(totals[0].pay).toBe(261.59);
    expect(totals[1].pay).toBe(392.43);
  });

  it('writes the text with the salary or with pieces', () => {
    const totals = workMonthTotals([row('2026-10-20', 7, 37.37), row('2026-11-03', 10, 39.243)]);
    expect(workMonthTotalsText(totals, true)).toBe('жовтень 261,59 · листопад 392,43');
    expect(workMonthTotalsText(totals, false)).toBe('жовтень 7 шт. · листопад 10 шт.');
  });

  it('pays nothing for a cancelled record', () => {
    expect(workPay(row('2026-10-20', 7, 10, true))).toBe(0);
  });
});
