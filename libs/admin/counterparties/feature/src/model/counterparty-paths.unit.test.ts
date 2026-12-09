import { describe, expect, it } from 'vitest';

import {
  counterpartiesPath,
  counterpartiesPageUrl,
  counterpartiesTabPath,
  customerCardPath,
  supplierCardPath,
  supplierIdOf,
} from './counterparty-paths';

describe('counterparty paths', () => {
  it('builds the page, tab and card addresses under «Менеджер сервісу»', () => {
    expect(counterpartiesPath).toBe('/crm/counterparties');
    expect(counterpartiesTabPath('clients')).toBe('/crm/counterparties');
    expect(counterpartiesTabPath('suppliers')).toBe('/crm/counterparties?tab=suppliers');
    expect(customerCardPath('c 40')).toBe('/crm/counterparties/clients/c%2040');
    expect(supplierCardPath(7)).toBe('/crm/counterparties/suppliers/7');
  });

  it('keeps the query of the page but drops the default tab', () => {
    const url = (query: string) => counterpartiesPageUrl(new URLSearchParams(query));
    expect(url('')).toBe('/crm/counterparties');
    expect(url('tab=clients&search=Атлас')).toBe(
      `/crm/counterparties?search=${encodeURIComponent('Атлас')}`,
    );
    expect(url('tab=suppliers&supplier=5')).toBe('/crm/counterparties?tab=suppliers&supplier=5');
  });

  it('reads a supplier ID only from a positive whole number', () => {
    expect(supplierIdOf('7')).toBe(7);
    expect(supplierIdOf('abc')).toBeNull();
    expect(supplierIdOf('7a')).toBeNull();
    expect(supplierIdOf('0')).toBeNull();
    expect(supplierIdOf('')).toBeNull();
  });
});
