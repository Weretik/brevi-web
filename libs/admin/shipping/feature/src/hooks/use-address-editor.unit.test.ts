import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useAddressEditor } from './use-address-editor';

import type { DeliveryAddress } from '@admin/shipping/model';

const api = vi.hoisted(() => ({
  create: vi.fn(),
  update: vi.fn(),
  makeDefault: vi.fn(),
  remove: vi.fn(),
}));

const idle = { isLoading: false };
const call = (fn: (arg: unknown) => Promise<unknown>) => (arg: unknown) => ({
  unwrap: () => fn(arg),
});
vi.mock('@admin/shipping/data-access', () => ({
  useCreateDeliveryAddressMutation: () => [call(api.create), idle],
  useUpdateDeliveryAddressMutation: () => [call(api.update), idle],
  useSetDefaultDeliveryAddressMutation: () => [call(api.makeDefault), idle],
  useDeleteDeliveryAddressMutation: () => [call(api.remove), idle],
}));

const address: DeliveryAddress = {
  id: 'a-2',
  kind: 'postomat',
  city: 'Львів',
  point: '7',
  recipientName: 'Ігор Савчук',
  recipientPhone: '380671234567',
  label: 'Склад',
  comment: null,
  isDefault: false,
  title: 'Львів, поштомат №7',
  createdAt: '2026-12-19T10:00:00Z',
};

const filled = {
  city: 'Київ',
  point: '12',
  recipientName: 'Олена Коваль',
  recipientPhone: '050 469 86 75',
};

afterEach(() => {
  Object.values(api).forEach((fn) => fn.mockReset());
});

describe('useAddressEditor', () => {
  it('does not send an address with empty fields and names them', async () => {
    const done = vi.fn();
    const { result } = renderHook(() => useAddressEditor('c-1', null, done));

    await act(() => result.current.save());

    expect(api.create).not.toHaveBeenCalled();
    expect(result.current.errors.city).toBeTruthy();
    expect(done).not.toHaveBeenCalled();
  });

  it('keeps the request id when the same address is retried after a failure', async () => {
    api.create.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(address);
    const done = vi.fn();
    const { result } = renderHook(() => useAddressEditor('c-1', null, done));

    act(() => result.current.change(filled));
    await act(() => result.current.save());
    expect(result.current.message).toBeTruthy();
    await act(() => result.current.save());

    const [first, second] = api.create.mock.calls.map(([arg]) => arg as { requestId: string });
    expect(second.requestId).toBe(first.requestId);
    expect(result.current.notice?.text).toBe('Адресу збережено.');
    expect(done).not.toHaveBeenCalled();
  });

  it('changes the address it has just added instead of adding it twice', async () => {
    api.create.mockResolvedValue(address);
    api.update.mockResolvedValue(address);
    const { result } = renderHook(() => useAddressEditor('c-1', null, vi.fn()));

    act(() => result.current.change(filled));
    await act(() => result.current.save());
    await act(() => result.current.save());

    expect(api.create).toHaveBeenCalledTimes(1);
    expect(api.update).toHaveBeenCalledWith(expect.objectContaining({ id: 'a-2' }));
  });

  it('opens an existing address read-only and saves a change without a request id', async () => {
    api.update.mockResolvedValue(address);
    const { result } = renderHook(() => useAddressEditor('c-1', address, vi.fn()));
    expect(result.current.editing).toBe(false);

    act(() => result.current.enableEditing());
    act(() => result.current.change({ city: 'Одеса' }));
    await act(() => result.current.save());

    expect(api.update).toHaveBeenCalledWith(
      expect.objectContaining({
        customerId: 'c-1',
        id: 'a-2',
        form: expect.objectContaining({ city: 'Одеса' }),
      }),
    );
  });

  it('makes the address the default one and removes it', async () => {
    api.makeDefault.mockResolvedValue(undefined);
    api.remove.mockRejectedValue(new Error('gone'));
    const { result } = renderHook(() => useAddressEditor('c-1', address, vi.fn()));

    await act(() => result.current.makeDefault());
    await act(() => result.current.remove());

    expect(api.makeDefault).toHaveBeenCalledWith({ customerId: 'c-1', id: 'a-2' });
    expect(api.remove).toHaveBeenCalledWith({ customerId: 'c-1', id: 'a-2' });
    expect(result.current.message).toBeTruthy();
  });
});
