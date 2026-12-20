import { describe, expect, it } from 'vitest';

import {
  createOpeningBalanceFormValues,
  openingBalanceBody,
  openingBalanceErrors,
} from './customer-opening-balance-form';

const none = {
  customerId: 'c1',
  amountMinor: 0,
  comment: null,
  enteredBy: null,
  enteredAt: null,
  version: 0,
};

describe('customer opening balance form', () => {
  it('starts empty while no balance was entered', () => {
    expect(createOpeningBalanceFormValues(none)).toEqual({ amount: '', comment: '' });
  });

  it('shows a saved balance as hryvnias', () => {
    const saved = { ...none, amountMinor: -125050, comment: 'За КП 12', version: 2 };
    expect(createOpeningBalanceFormValues(saved)).toEqual({
      amount: '-1250,50',
      comment: 'За КП 12',
    });
  });

  it('accepts a debt, an overpayment and an empty amount (remove)', () => {
    expect(openingBalanceErrors({ amount: '12 500,00', comment: '' })).toEqual({});
    expect(openingBalanceErrors({ amount: '-300', comment: '' })).toEqual({});
    expect(openingBalanceErrors({ amount: ' ', comment: '' })).toEqual({});
  });

  it('rejects text that is not money and a long comment', () => {
    const errors = openingBalanceErrors({ amount: 'сто', comment: 'x'.repeat(501) });
    expect(errors.amount).toBeTruthy();
    expect(errors.comment).toBeTruthy();
  });

  it('sends kopecks, drops an empty comment and any comment of a removal', () => {
    expect(openingBalanceBody({ amount: '12 500,5', comment: ' борг ' }, 3)).toEqual({
      amountMinor: 1250050,
      comment: 'борг',
      version: 3,
    });
    expect(openingBalanceBody({ amount: '', comment: 'x' }, 3)).toEqual({
      amountMinor: 0,
      comment: null,
      version: 3,
    });
  });
});
