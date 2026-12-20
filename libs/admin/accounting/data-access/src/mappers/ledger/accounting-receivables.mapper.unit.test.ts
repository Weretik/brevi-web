import { describe, expect, it } from 'vitest';

import { mapCustomerSettlement, mapReceivablesPolicy } from './accounting-receivables.mapper';

const balance = {
  customerId: 'c1',
  amountMinor: 0,
  comment: null,
  enteredBy: null,
  enteredAt: null,
  version: 0,
};

describe('receivables mappers', () => {
  it('reads a policy that was never set', () => {
    expect(
      mapReceivablesPolicy({ startDate: null, version: 0, changedBy: null, changedAt: null }),
    ).toEqual({ startDate: null, version: 0, changedBy: null, changedAt: null });
  });

  it('reads a settlement with an opening balance and deals left out', () => {
    const settlement = mapCustomerSettlement({
      startDate: '2027-01-01',
      openingBalance: { ...balance, amountMinor: 50_000, version: 1, enteredBy: 'Юлія' },
      dealCount: 2,
      dealsMinor: 300_000,
      paidMinor: 100_000,
      remainderMinor: 250_000,
      leftOutDealCount: 1,
      leftOutDealsMinor: 1_262_850,
    });
    expect(settlement.startDate).toBe('2027-01-01');
    expect(settlement.openingBalance.amountMinor).toBe(50_000);
    expect(settlement.leftOutDealsMinor).toBe(1_262_850);
  });

  it('refuses a wrong date', () => {
    expect(() =>
      mapReceivablesPolicy({
        startDate: '01.01.2027',
        version: 1,
        changedBy: null,
        changedAt: null,
      }),
    ).toThrow();
  });
});
