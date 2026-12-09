import { describe, expect, it } from 'vitest';

import {
  counterpartiesPath,
  counterpartiesTabPath,
  customerCardPath,
  supplierCardPath,
} from './counterparty-paths';

describe('counterparty paths', () => {
  it('builds the page, tab and card addresses under «Менеджер сервісу»', () => {
    expect(counterpartiesPath).toBe('/crm/counterparties');
    expect(counterpartiesTabPath('clients')).toBe('/crm/counterparties');
    expect(counterpartiesTabPath('suppliers')).toBe('/crm/counterparties?tab=suppliers');
    expect(customerCardPath('c 40')).toBe('/crm/counterparties/clients/c%2040');
    expect(supplierCardPath(7)).toBe('/crm/counterparties/suppliers/7');
  });
});
