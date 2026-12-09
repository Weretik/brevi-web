import { describe, expect, it } from 'vitest';

import { accessPagesOf } from './page-access';

describe('accessPagesOf', () => {
  it('keeps «Контрагенти» on its access page at the new and the old addresses', () => {
    for (const path of [
      '/crm/counterparties',
      '/crm/counterparties/clients/c-40',
      '/crm/counterparties/suppliers/7',
      '/references/counterparties',
      '/references/counterparties/suppliers/7',
      '/references/supplier',
      '/crm/clients',
      '/crm/clients/c-40',
    ]) {
      expect(accessPagesOf(path)).toEqual(['counterparties']);
    }
  });

  it('leaves «Бухгалтерія → Контрагенти» on «Бухгалтерія»', () => {
    expect(accessPagesOf('/accounting/counterparties')).toEqual(['accounting']);
  });
});
