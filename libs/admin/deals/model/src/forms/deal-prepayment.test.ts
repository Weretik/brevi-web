import { describe, expect, it } from 'vitest';

import {
  dealFormFromDetail,
  dealInputFromForm,
  emptyDealForm,
  validateDealForm,
} from './deal-form';
import { markPrepaid, prepaymentMonthHint } from './deal-prepayment';

import type { DealDetail } from '../entities/deal';

const saved = (prepaidOn: string | null) =>
  dealFormFromDetail({
    title: 'Куртки',
    customerId: 'c-1',
    openedAt: '2026-11-28T09:30:00Z',
    closedAt: null,
    prepaidOn,
    total: 500,
    currency: 'UAH',
    retroBonus: 0,
    lines: [],
  } as unknown as DealDetail);

describe('«Дата передоплати» (DEAL-004)', () => {
  it('moves the opening date to the first prepayment, also while the day is being typed', () => {
    const typing = markPrepaid(saved(null), '0002-12-03');
    const typed = markPrepaid(typing, '2026-12-03');
    expect(typed).toMatchObject({ prepaidOn: '2026-12-03', openedOn: '2026-12-03' });
    expect(dealInputFromForm(typed)).toMatchObject({
      prepaidOn: '2026-12-03',
      openedAt: '2026-12-02T22:00:00.000Z',
    });
  });

  it('gives the saved opening date back when the mark is cleared before saving', () => {
    const cleared = markPrepaid(markPrepaid(saved(null), '2026-12-03'), '');
    expect(cleared).toMatchObject({ prepaidOn: '', openedOn: '2026-11-28' });
    expect(dealInputFromForm(cleared)).toMatchObject({
      prepaidOn: null,
      openedAt: '2026-11-28T09:30:00Z',
    });
  });

  it('keeps an opening date set by hand and one of a deal with a saved prepayment', () => {
    const byHand = { ...markPrepaid(saved(null), '2026-12-03'), openedOn: '2026-11-30' };
    expect(markPrepaid(byHand, '2026-12-04').openedOn).toBe('2026-11-30');
    expect(markPrepaid(saved('2026-12-01'), '2026-12-04').openedOn).toBe('2026-11-28');
  });

  it('names the month of the sale only when it differs from the prepayment', () => {
    expect(prepaymentMonthHint({ prepaidOn: '2026-12-03', openedOn: '2026-12-01' })).toBeNull();
    expect(prepaymentMonthHint({ prepaidOn: '', openedOn: '2026-12-01' })).toBeNull();
    expect(prepaymentMonthHint({ prepaidOn: '2026-12-03', openedOn: '2026-11-28' })).toContain(
      'листопад',
    );
  });

  it('refuses a day in the future, as the server does', () => {
    const values = { ...emptyDealForm(), title: 'А' };
    expect(validateDealForm({ ...values, prepaidOn: '2999-01-01' }, false).prepaidOn).toBe(
      'Дата передоплати не може бути в майбутньому.',
    );
    expect(validateDealForm({ ...values, prepaidOn: '2026-01-01' }, false)).toEqual({});
  });
});
