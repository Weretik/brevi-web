import { HttpError } from '@admin/shared/api-client';
import { describe, expect, it } from 'vitest';

import { managerPayrollApiError } from './manager-payroll-api';
import { mapPayoutOptions, mapPayrollMonth, mapPayrollRates } from './manager-payroll-response';

const month: Parameters<typeof mapPayrollMonth>[0] = {
  month: '2026-11',
  workDays: 21,
  commissionPercent: 4,
  fixedAmount: 2000,
  accrued: 5600,
  paid: 5600,
  toPay: 0,
  managers: [
    {
      userId: 5,
      name: 'Настя',
      workDays: 21,
      workedDays: 21,
      commissionPercent: 4,
      fixedAmount: 2000,
      salesTotal: 100_000,
      retroBonusTotal: 10_000,
      base: 90_000,
      commission: 3600,
      fixedPart: 2000,
      accrued: 5600,
      payout: {
        id: 'p-1',
        paidOn: '2026-12-05',
        paidAt: '2026-12-05T10:00:00Z',
        paidBy: 'Юлія',
        amount: 5600,
        expense: 'Recorded',
      },
      deals: [
        {
          dealId: 'd-1',
          title: 'Куртки',
          customerName: null,
          openedOn: '2026-11-03',
          prepaidOn: '2026-11-03',
          total: 100_000,
          retroBonus: 10_000,
          base: 90_000,
          accrual: 3600,
        },
      ],
    },
  ],
  leftOut: [
    {
      dealId: 'd-2',
      title: 'Халати',
      customerName: 'ТОВ «Мрія»',
      managerName: null,
      openedOn: '2026-11-04',
      prepaidOn: null,
      base: 500,
      reason: 'NoPrepayment',
    },
  ],
};

describe('manager payroll responses', () => {
  it('maps a month with a paid manager and the deals left out', () => {
    expect(mapPayrollMonth(month)).toEqual(month);
  });

  it('maps the rates and the choices of a payout', () => {
    const rates = [{ fromMonth: '2026-11', commissionPercent: 4, fixedAmount: 2000 }];
    expect(mapPayrollRates(rates)).toEqual(rates);
    const options = {
      earliestDate: '2026-10-01',
      accounts: [{ id: 'a-1', name: 'Каса', openingDate: '2026-10-01' }],
      categories: [{ id: 'c-1', name: 'Зарплата', parentName: 'Персонал' }],
    };
    expect(mapPayoutOptions(options)).toEqual(options);
  });

  it('shows the text of the server when the calculation has changed', () => {
    const error = managerPayrollApiError(
      new HttpError(409, { detail: 'Розрахунок змінився. Перевірте нову суму.' }),
    );
    expect(error.message).toBe('Розрахунок змінився. Перевірте нову суму.');
  });
});
