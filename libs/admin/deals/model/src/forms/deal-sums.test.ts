import { describe, expect, it } from 'vitest';

import { emptyDealForm } from './deal-form';
import { emptyDealLine } from './deal-lines';
import { dealBalance, dealFormSalaryBase, dealFormTotal, dealLineSum } from './deal-sums';

const client = { publicId: 'c-1', name: 'ТОВ «Мрія»' };

describe('deal sums', () => {
  it('counts line sums in kopecks and the deal sum from its lines, else the typed sum', () => {
    const line = { ...emptyDealLine(), quantity: '3', price: '10,005' };
    expect(dealLineSum(line)).toBe(30.03);
    expect(dealFormTotal({ ...emptyDealForm(client), total: '999', lines: [line, line] })).toBe(
      60.06,
    );
    expect(dealFormTotal({ ...emptyDealForm(client), total: '1 500,5' })).toBe(1500.5);
  });

  it('counts the salary sum as the deal sum without the retro bonus (DEAL-003 D1)', () => {
    const values = { ...emptyDealForm(client), total: '10 000' };
    expect(dealFormSalaryBase({ ...values, retroBonus: '1000' })).toBe(9000);
    expect(dealFormSalaryBase({ ...values, retroBonus: '' })).toBe(10000);
    expect(dealFormSalaryBase({ ...values, retroBonus: 'abc' })).toBe(10000);
  });

  it('balances the UAH deals of a client against its payments', () => {
    const totals = [
      { currency: 'USD', count: 1, amount: 100 },
      { currency: 'UAH', count: 3, amount: 12000.5 },
    ];
    expect(dealBalance(totals, 7000.25)).toEqual({
      count: 3,
      amount: 12000.5,
      paid: 7000.25,
      debt: 5000.25,
    });
    expect(dealBalance([], 300).debt).toBe(-300);
  });
});
