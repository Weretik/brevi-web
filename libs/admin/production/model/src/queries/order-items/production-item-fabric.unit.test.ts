import { describe, expect, it } from 'vitest';

import { fabricDeviation, itemFabricPlan } from './production-item-fabric';

describe('fabricDeviation', () => {
  it('is over when the fact is above the plan', () => {
    expect(fabricDeviation(12, 13.5)).toEqual({ difference: 1.5, over: true });
  });

  it('is not over when equal or below', () => {
    expect(fabricDeviation(12, 12)).toEqual({ difference: 0, over: false });
    expect(fabricDeviation(12, 9)).toEqual({ difference: -3, over: false });
  });

  it('cannot compare without a plan or a fact', () => {
    expect(fabricDeviation(null, 5)).toEqual({ difference: null, over: false });
    expect(fabricDeviation(5, null)).toEqual({ difference: null, over: false });
  });
});

describe('itemFabricPlan', () => {
  it('takes the plan of the «Тканина» tab even when the item stores none', () => {
    expect(itemFabricPlan([{ planned: 17.5 }], null)).toBe(17.5);
    expect(itemFabricPlan([{ planned: 22 }, { planned: 3 }], 20)).toBe(25);
  });

  it('falls back to the stored metres, and to no plan at all', () => {
    expect(itemFabricPlan(undefined, 15)).toBe(15);
    expect(itemFabricPlan([], null)).toBeNull();
  });
});
