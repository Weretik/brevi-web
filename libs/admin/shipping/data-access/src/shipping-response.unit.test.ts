import { describe, expect, it } from 'vitest';

import { addressBody, mapShipment, shipmentBody } from './shipping-response';

describe('shipping response', () => {
  it('maps a shipment with an unknown state to «other» and empty values to null', () => {
    const shipment = mapShipment({
      id: 's1',
      waybillNumber: '20450123456789',
      sentOn: '2026-12-19',
      seats: 1,
      comment: null,
      address: {
        kind: 'branch',
        city: 'Київ',
        point: '12',
        recipientName: 'Олена',
        recipientPhone: '380671234567',
        title: 'Київ, відділення №12',
      },
      legalEntityId: 'le-1',
      legalEntityName: 'Папір-Мал ТОВ',
      legalEntityTaxCode: null,
      state: 'somethingNew',
      statusText: null,
      scheduledOn: null,
      receivedAt: null,
      checkedAt: null,
      canEdit: true,
      createdAt: '2026-12-19T10:00:00Z',
    });
    expect(shipment.state).toBe('other');
    expect(shipment.legalEntity).toEqual({ id: 'le-1', name: 'Папір-Мал ТОВ', taxCode: null });
    expect(shipment.address.kind).toBe('branch');
  });

  it('sends trimmed fields, empty optional ones as null, the waybill without spaces', () => {
    expect(
      addressBody({
        kind: 'courier',
        city: ' Львів ',
        point: 'вул. Зелена, 5',
        recipientName: 'Ігор',
        recipientPhone: '067 123 45 67',
        label: ' ',
        comment: '',
      }),
    ).toEqual({
      kind: 'courier',
      city: 'Львів',
      point: 'вул. Зелена, 5',
      recipientName: 'Ігор',
      recipientPhone: '067 123 45 67',
      label: null,
      comment: null,
    });
    expect(
      shipmentBody({
        waybillNumber: '20 4501-2345 6789',
        sentOn: '2026-12-19',
        seats: '2',
        comment: '',
        addressId: 'a1',
        legalEntityId: 'le-1',
      }),
    ).toEqual({
      waybillNumber: '20450123456789',
      sentOn: '2026-12-19',
      seats: 2,
      comment: null,
      addressId: 'a1',
      legalEntityId: 'le-1',
    });
  });
});
