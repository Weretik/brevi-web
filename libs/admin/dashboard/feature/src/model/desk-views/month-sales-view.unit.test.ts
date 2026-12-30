import { describe, expect, it } from 'vitest';

import { monthSalesView, roundScale } from './month-sales-view';

import type { MonthSale, MonthSales } from '@admin/deals/model';

const sale = (dealId: string, managerId: number | null, amount: number): MonthSale => ({
  dealId,
  title: dealId,
  openedOn: '2026-12-03',
  customerId: null,
  customerName: null,
  managerId,
  managerName: null,
  stageName: null,
  amount,
});

const data: MonthSales = {
  month: '2026-12',
  total: 700,
  count: 3,
  withoutPrepayment: 0,
  managers: [
    { userId: 9, name: 'Вадим', total: 500, count: 1 },
    { userId: 4, name: 'Настя', total: 150, count: 1 },
    { userId: null, name: 'Без відповідального', total: 50, count: 1 },
  ],
  months: [
    { month: '2026-11', total: 0, count: 0, parts: [] },
    {
      month: '2026-12',
      total: 700,
      count: 3,
      parts: [
        { userId: null, total: 50, count: 1 },
        { userId: 4, total: 150, count: 1 },
        { userId: 9, total: 500, count: 1 },
      ],
    },
  ],
  sales: [sale('a', 9, 500), sale('b', 4, 150), sale('c', null, 50)],
};

describe('monthSalesView (DEAL-004 R-05)', () => {
  it('counts the sum and the number from the rows of the list', () => {
    const view = monthSalesView(data, 'all');
    expect([view.total, view.count, view.scale]).toEqual([700, 3, 800]);
    expect(view.bars[1]?.parts.map((part) => part.name)).toEqual([
      'Вадим',
      'Настя',
      'Без відповідального',
    ]);
  });

  it('keeps only the chosen manager in the list and the bars, with the same color', () => {
    const all = monthSalesView(data, 'all');
    const view = monthSalesView(data, 4);
    expect([view.total, view.count]).toEqual([150, 1]);
    expect(view.sales.map((item) => item.dealId)).toEqual(['b']);
    expect(view.bars[1]).toMatchObject({ total: 150, count: 1 });
    expect(view.managers.map((manager) => manager.dimmed)).toEqual([true, false, true]);
    expect(view.managers.map((manager) => manager.color)).toEqual(
      all.managers.map((manager) => manager.color),
    );
    expect(view.bars[1]?.parts[0]?.color).toBe('chart.first');
    expect(monthSalesView(data, null).sales.map((item) => item.dealId)).toEqual(['c']);
  });

  it('rounds the scale up to a short number', () => {
    expect([0, 1000, 1001, 130_000, 450_000, 900_000].map(roundScale)).toEqual([
      1000, 1000, 1500, 150_000, 500_000, 1_000_000,
    ]);
  });
});
