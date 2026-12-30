import { describe, expect, it } from 'vitest';

import { daysFormOf, daysInputOf, validateDaysForm } from './days-form';
import { payoutFormOf, payoutInputOf, validatePayoutForm } from './payout-form';
import { ratesFormOf, ratesInputOf, validateRatesForm } from './rates-form';

import type { ManagerSalary, PayrollMonth } from '../entities/payroll-month';
import type { PayoutOptions } from '../entities/payroll-settings';

const salary = (userId: number, change: Partial<ManagerSalary> = {}): ManagerSalary => ({
  userId,
  name: `Менеджер ${userId}`,
  workDays: 20,
  workedDays: 20,
  commissionPercent: 4,
  fixedAmount: 2000,
  salesTotal: 100_000,
  retroBonusTotal: 10_000,
  base: 90_000,
  commission: 3600,
  fixedPart: 2000,
  accrued: 5600,
  payout: null,
  deals: [],
  ...change,
});

const paid = {
  id: 'p-1',
  paidOn: '2026-12-05',
  paidAt: '2026-12-05T10:00:00Z',
  paidBy: 'Юлія',
  amount: 5600,
  expense: 'Recorded',
} as const;

const month: PayrollMonth = {
  month: '2026-11',
  workDays: 20,
  commissionPercent: 4.5,
  fixedAmount: 2000,
  accrued: 11_200,
  paid: 0,
  toPay: 11_200,
  managers: [salary(1, { workedDays: 10 }), salary(2), salary(3, { payout: paid })],
  leftOut: [],
};

const options: PayoutOptions = {
  earliestDate: '2026-10-01',
  accounts: [
    { id: 'a-1', name: 'Каса', openingDate: '2026-10-01' },
    { id: 'a-2', name: 'Банк', openingDate: '2026-12-10' },
  ],
  categories: [{ id: 'c-1', name: 'Зарплата', parentName: null }],
};

describe('«Робочі дні» (R-03)', () => {
  it('shows a whole month as empty and sends no paid manager', () => {
    const form = daysFormOf(month);
    expect(form).toEqual({ workDays: '20', worked: { 1: '10', 2: '', 3: '' } });
    expect(daysInputOf({ ...form, workDays: '21' }, month)).toEqual({
      workDays: 21,
      managers: [
        { userId: 1, workedDays: 10 },
        { userId: 2, workedDays: null },
      ],
    });
  });

  it('takes whole days not above the working ones', () => {
    const form = daysFormOf(month);
    expect(validateDaysForm(form, month)).toBeNull();
    expect(validateDaysForm({ ...form, worked: { 1: '21', 2: '1,5' } }, month)?.worked).toEqual({
      1: 'Від 0 до 20 днів.',
      2: 'Від 0 до 20 днів.',
    });
    expect(validateDaysForm({ ...form, workDays: '0' }, month)?.workDays).toBe('Від 1 до 31 дня.');
  });
});

describe('«Ставки» (R-04)', () => {
  it('starts from the rates of the month and reads a comma', () => {
    const form = ratesFormOf(month);
    expect(form).toEqual({ fromMonth: '2026-11', commissionPercent: '4,5', fixedAmount: '2000' });
    expect(ratesInputOf({ ...form, fixedAmount: '2 500,50' })).toEqual({
      fromMonth: '2026-11',
      commissionPercent: 4.5,
      fixedAmount: 2500.5,
    });
  });

  it('refuses a percent above 100, three digits after the comma and an empty month', () => {
    expect(
      Object.keys(
        validateRatesForm({ fromMonth: '', commissionPercent: '101', fixedAmount: '1,001' }) ?? {},
      ),
    ).toEqual(['fromMonth', 'commissionPercent', 'fixedAmount']);
    expect(validateRatesForm(ratesFormOf(month))).toBeNull();
  });
});

describe('«Виплатити» (R-06)', () => {
  it('chooses the only category, not one of two accounts, and sends the sum on the page', () => {
    const form = payoutFormOf(options, '2026-12-30');
    expect(form).toEqual({ paidOn: '2026-12-30', accountId: '', categoryId: 'c-1' });
    expect(payoutInputOf({ ...form, accountId: 'a-1' }, salary(1))).toEqual({
      userId: 1,
      paidOn: '2026-12-30',
      accountId: 'a-1',
      categoryId: 'c-1',
      expectedAmount: 5600,
    });
  });

  it('keeps the payday between the start of the account and today', () => {
    const check = (paidOn: string, accountId: string) =>
      validatePayoutForm({ paidOn, accountId, categoryId: 'c-1' }, options, '2026-12-30');
    expect(check('2026-12-09', 'a-1')).toBeNull();
    expect(check('2026-12-09', 'a-2')).toEqual({ paidOn: 'Не раніше 10.12.2026.' });
    expect(check('2026-12-31', 'a-1')).toEqual({
      paidOn: 'Дата виплати не може бути в майбутньому.',
    });
    expect(check('2026-12-09', '')).toEqual({ accountId: 'Оберіть рахунок.' });
  });
});
