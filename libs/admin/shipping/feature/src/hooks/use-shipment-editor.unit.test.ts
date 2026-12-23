import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useShipmentEditor } from './use-shipment-editor';

import type { DeliveryAddress, Shipment } from '@admin/shipping/model';

const api = vi.hoisted(() => ({ create: vi.fn(), update: vi.fn(), remove: vi.fn() }));
const card = vi.hoisted(() => ({ legalEntities: [] as unknown[] }));

const idle = { isLoading: false };
const call = (fn: (arg: unknown) => Promise<unknown>) => (arg: unknown) => ({
  unwrap: () => fn(arg),
});
vi.mock('@admin/counterparties/data-access', () => ({
  useGetCustomerNamesQuery: () => ({ currentData: { legalEntities: card.legalEntities } }),
}));
vi.mock('@admin/shipping/data-access', () => ({
  useCreateShipmentMutation: () => [call(api.create), idle],
  useUpdateShipmentMutation: () => [call(api.update), idle],
  useDeleteShipmentMutation: () => [call(api.remove), idle],
}));

const home: DeliveryAddress = {
  id: 'a-1',
  kind: 'branch',
  city: 'Київ',
  point: '12',
  recipientName: 'Олена Коваль',
  recipientPhone: '380504698675',
  label: null,
  comment: null,
  isDefault: true,
  title: 'Київ, відділення №12',
  createdAt: '2026-12-19T10:00:00Z',
};
const office: DeliveryAddress = {
  ...home,
  id: 'a-2',
  isDefault: false,
  point: '3',
  title: 'Київ, відділення №3',
};

const shipment: Shipment = {
  id: 's-1',
  waybillNumber: '20450000000001',
  sentOn: '2026-12-18',
  seats: 2,
  comment: null,
  address: {
    kind: 'branch',
    city: 'Київ',
    point: '3',
    recipientName: 'Олена Коваль',
    recipientPhone: '380504698675',
    title: 'Київ, відділення №3',
  },
  legalEntity: { id: 'le-2', name: 'Папір Продакт', taxCode: null },
  state: 'inTransit',
  statusText: 'Прямує до міста',
  scheduledOn: null,
  receivedAt: null,
  checkedAt: null,
  canEdit: true,
  createdAt: '2026-12-18T10:00:00Z',
};

afterEach(() => {
  Object.values(api).forEach((fn) => fn.mockReset());
  card.legalEntities = [];
});

describe('useShipmentEditor', () => {
  it('starts a new waybill with the default address and refuses a wrong number', async () => {
    const { result } = renderHook(() => useShipmentEditor('c-1', null, [office, home], vi.fn()));
    expect(result.current.values.addressId).toBe('a-1');

    act(() => result.current.change({ waybillNumber: '123' }));
    await act(() => result.current.save());

    expect(api.create).not.toHaveBeenCalled();
    expect(result.current.errors.waybillNumber).toBeTruthy();
  });

  it('opens an existing waybill with the address its copy matches and saves a change', async () => {
    api.update.mockResolvedValue(shipment);
    const done = vi.fn();
    const { result } = renderHook(() => useShipmentEditor('c-1', shipment, [home, office], done));
    expect(result.current.editing).toBe(false);
    expect(result.current.values.addressId).toBe('a-2');

    act(() => result.current.enableEditing());
    act(() => result.current.change({ seats: '3' }));
    await act(() => result.current.save());

    expect(api.update).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 's-1',
        form: expect.objectContaining({ seats: '3', addressId: 'a-2', legalEntityId: 'le-2' }),
      }),
    );
    expect(result.current.notice?.text).toBe('Відправку збережено.');
    expect(done).not.toHaveBeenCalled();
  });

  it.each([
    ['the only legal entity', [{ id: 'le-1' }], 'le-1'],
    ['nothing when there are two', [{ id: 'le-1' }, { id: 'le-2' }], null],
  ])('takes %s of the client (CP-004 R-06)', async (_case, legalEntities, expected) => {
    card.legalEntities = legalEntities;
    api.create.mockResolvedValue(shipment);
    const { result } = renderHook(() => useShipmentEditor('c-1', null, [home], vi.fn()));

    act(() => result.current.change({ waybillNumber: '20450000000002' }));
    await act(() => result.current.save());

    expect(api.create).toHaveBeenCalledWith(
      expect.objectContaining({ form: expect.objectContaining({ legalEntityId: expected }) }),
    );
  });

  it('removes a waybill and shows the reason when it fails', async () => {
    api.remove.mockRejectedValue(new Error('gone'));
    const done = vi.fn();
    const { result } = renderHook(() => useShipmentEditor('c-1', shipment, [home], done));

    await act(() => result.current.remove());

    expect(api.remove).toHaveBeenCalledWith({ customerId: 'c-1', id: 's-1' });
    expect(result.current.message).toBeTruthy();
    expect(done).not.toHaveBeenCalled();
  });
});
