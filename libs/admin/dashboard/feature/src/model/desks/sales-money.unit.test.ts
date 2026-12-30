import { describe, expect, it } from 'vitest';

import { dealCount, salesMoney } from './sales-money';

describe('texts of «Продажі за місяць»', () => {
  it('writes sums without empty kopecks and declines «угода»', () => {
    expect(salesMoney(1250)).toMatch(/^1\s?250 ₴$/);
    expect(salesMoney(12.5)).toBe('12,50 ₴');
    expect([1, 3, 5, 21].map(dealCount)).toEqual(['1 угода', '3 угоди', '5 угод', '21 угода']);
  });
});
