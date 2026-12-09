import { describe, expect, it } from 'vitest';

import { orderSewnTotals } from './production-order-sewn';

describe('orderSewnTotals', () => {
  it('sums the known items and skips the missing ones', () => {
    expect(
      orderSewnTotals([
        { sewn: 3, cut: 5, quantity: 10 },
        undefined,
        { sewn: 2, cut: 2, quantity: 20 },
        null,
      ]),
    ).toEqual({ known: 2, sewn: 5, cut: 7, quantity: 30 });
  });
});
