import { describe, expect, it } from 'vitest';

import { embroideryCardState, readEmbroideryCardCustomer } from './embroidery-card-customer';

describe('embroidery card customer', () => {
  it('reads back the client a card passed and ignores anything else', () => {
    const customer = { publicId: '6f9619ff-8b86-d011-b42d-00cf4fc964ff', name: 'ТОВ «Агро»' };
    expect(readEmbroideryCardCustomer(embroideryCardState(customer))).toEqual(customer);
    expect(readEmbroideryCardCustomer(null)).toBeNull();
    expect(readEmbroideryCardCustomer({ embroideryCustomer: { name: 1 } })).toBeNull();
  });
});
