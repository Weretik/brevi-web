import { describe, expect, it } from 'vitest';

import {
  emptyShipmentForm,
  kyivToday,
  normalizeWaybill,
  shipmentFormErrors,
} from './shipment-form';

describe('shipment form', () => {
  it('drops spaces and dashes of a waybill', () => {
    expect(normalizeWaybill('20 4501-2345 6789')).toBe('20450123456789');
    expect(normalizeWaybill('2045')).toBeNull();
  });

  it('refuses a future day, wrong seats and a missing address', () => {
    const form = {
      ...emptyShipmentForm('', '2026-12-20'),
      waybillNumber: '20450123456789',
      seats: '0',
    };
    expect(shipmentFormErrors(form, '2026-12-19')).toEqual({
      sentOn: 'Дата відправки не може бути в майбутньому.',
      seats: 'Кількість місць — від 1 до 99.',
      addressId: 'Оберіть адресу доставки клієнта.',
    });
  });

  it('takes today in Kyiv', () => {
    expect(kyivToday(new Date('2026-12-19T23:30:00Z'))).toBe('2026-12-20');
  });
});
