import { describe, expect, it } from 'vitest';

import { newProductionOrderPath, newQuoteState } from './customer-card-links';

import type { CustomerDetail } from '@admin/counterparties/model';

describe('client card links', () => {
  it('opens the КП editor and the order page for this client', () => {
    const customer = {
      publicId: '6f9619ff-8b86-d011-b42d-00cf4fc964ff',
      displayName: 'Агро',
      legalName: null,
      contactName: 'Олена',
    } as unknown as CustomerDetail;
    expect(newQuoteState(customer).prefill).toEqual({
      internalName: 'Агро',
      companyName: 'Агро',
      recipientName: 'Олена',
      customerPublicId: customer.publicId,
    });
    expect(newProductionOrderPath('ТОВ «Агро» & Ко')).toBe(
      '/production/orders/new?client=%D0%A2%D0%9E%D0%92+%C2%AB%D0%90%D0%B3%D1%80%D0%BE%C2%BB+%26+%D0%9A%D0%BE',
    );
  });
});
