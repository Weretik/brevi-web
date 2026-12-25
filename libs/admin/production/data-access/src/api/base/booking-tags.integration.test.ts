import { adminApi, createAdminApiStore } from '@admin/shared/api-client';
import { configureAppConfig } from '@admin/shared/config';
import { afterEach, expect, it, vi } from 'vitest';

import { productionBaseApi } from './production-base-api';
import { productionTrackingApi } from '../orders/production-tracking.api';

vi.mock('../../mappers/orders/card/production-order.mapper', () => ({
  mapProductionOrder: (value: unknown) => value,
}));

const booked = vi.fn();
const store = createAdminApiStore();

/** Stands for «Тканина» of the item and «Залишки», which live in the warehouse library. */
const readers = productionBaseApi.injectEndpoints({
  endpoints: (build) => ({
    readItemBooking: build.query<number, void>({
      queryFn: () => ({ data: booked() as number }),
      providesTags: [{ type: 'ItemFabric', id: '43-6' }],
    }),
    readStockBooking: build.query<number, void>({
      queryFn: () => ({ data: booked() as number }),
      providesTags: [{ type: 'FabricStock', id: 'LIST' }],
    }),
  }),
});

afterEach(() => {
  store.dispatch(adminApi.util.resetApiState());
  vi.unstubAllGlobals();
});

it('reads the booking of the item and of the stock again once an item is «Завершено»', async () => {
  configureAppConfig({ production: true, api: { baseUrl: 'http://localhost' } });
  const answer = () =>
    new Response('{}', { status: 200, headers: { 'Content-Type': 'application/json' } });
  vi.stubGlobal(
    'fetch',
    vi.fn().mockImplementation(() => Promise.resolve(answer())),
  );
  booked.mockReturnValue(44);
  const item = store.dispatch(readers.endpoints.readItemBooking.initiate());
  const stock = store.dispatch(readers.endpoints.readStockBooking.initiate());
  expect(await item.unwrap()).toBe(44);
  expect(await stock.unwrap()).toBe(44);

  booked.mockReturnValue(0);
  await store
    .dispatch(
      productionTrackingApi.endpoints.setProductionItemStages.initiate({
        id: 43,
        itemId: 6,
        version: 1,
        stages: ['Complete'],
      }),
    )
    .unwrap();

  await vi.waitFor(() => expect(booked).toHaveBeenCalledTimes(4));
});
