import { describe, expect, it } from 'vitest';

import { counterpartiesTabOf, counterpartiesTabs } from './counterparties-tabs';

describe('counterparties tabs', () => {
  it('shows clients first, then suppliers', () => {
    expect(counterpartiesTabs.map((tab) => tab.label)).toEqual(['Клієнти', 'Постачальники']);
  });

  it('keeps a known tab and falls back to clients', () => {
    expect(counterpartiesTabOf('suppliers')).toBe('suppliers');
    expect(counterpartiesTabOf('clients')).toBe('clients');
    expect(counterpartiesTabOf(null)).toBe('clients');
    expect(counterpartiesTabOf('purchases')).toBe('clients');
  });
});
