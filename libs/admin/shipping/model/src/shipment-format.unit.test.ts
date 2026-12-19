import { describe, expect, it } from 'vitest';

import { formatDay, formatWaybill, shipmentStatusHint, shippingProblems } from './shipment-format';

import type { Shipment, ShippingStatus } from './shipment';

const status: ShippingStatus = {
  connected: true,
  lastRunAt: '2026-12-19T10:00:00Z',
  lastChecked: 3,
  lastChanged: 1,
  lastError: null,
  tracked: 3,
  total: 5,
};

describe('shipment format', () => {
  it('shows the waybill as the cabinet does', () => {
    expect(formatWaybill('20450123456789')).toBe('20 4501 2345 6789');
    expect(formatDay('2026-12-19')).toBe('19.12.2026');
  });

  it('says the planned day until the parcel is received', () => {
    const shipment = { state: 'atBranch', scheduledOn: '2026-12-20', receivedAt: null } as Shipment;
    expect(shipmentStatusHint(shipment)).toBe('Планова доставка 20.12.2026');
  });

  it('shows only problems of the connection', () => {
    expect(shippingProblems(status)).toEqual([]);
    expect(shippingProblems({ ...status, connected: false })[0]).toMatch(
      /^Нову пошту не підключено/,
    );
    expect(shippingProblems({ ...status, lastError: 'Нова пошта недоступна.' })).toEqual([
      'Останнє оновлення статусів не вдалося: Нова пошта недоступна.',
    ]);
    expect(shippingProblems({ ...status, lastRunAt: null })[0]).toMatch(/Фонові задачі/);
  });
});
