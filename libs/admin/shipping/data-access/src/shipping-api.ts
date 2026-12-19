import { adminApi, apiCall, apiClient, toAdminApiError } from '@admin/shared/api-client';

import {
  mapAddresses,
  mapShipment,
  mapShipmentsPage,
  mapShippingStatus,
} from './shipping-response';

import type { AdminApiError } from '@admin/shared/api-client';
import type {
  DeliveryAddress,
  Shipment,
  ShipmentsPage,
  ShipmentsQuery,
  ShippingStatus,
} from '@admin/shipping/model';

/** 409 (waybill taken, received, too many addresses) and 503 (Nova Poshta not connected) carry the server's text. */
export function shippingApiError(value: unknown): AdminApiError {
  return toAdminApiError(value, {
    unauthorized: 'Немає прав на відправки.',
    notFound: 'Не знайдено.',
    badRequest: 'Перевірте введені дані.',
  });
}

const shippingApiBase = adminApi.enhanceEndpoints({
  addTagTypes: ['DeliveryAddresses', 'Shipments', 'ShippingStatus'],
});

/** «Відправки» (SHP-001): the client card tab, «Оновити статус» and «Нова пошта». */
export const shippingApi = shippingApiBase.injectEndpoints({
  endpoints: (build) => ({
    getCustomerAddresses: build.query<DeliveryAddress[], string>({
      queryFn: (customerId, { signal }) =>
        apiCall(
          apiClient.GET('/api/shipping/customers/{customerId}/addresses', {
            params: { path: { customerId } },
            signal,
          }),
          mapAddresses,
          shippingApiError,
        ),
      providesTags: (_result, _error, customerId) => [
        { type: 'DeliveryAddresses', id: customerId },
      ],
    }),
    getCustomerShipments: build.query<ShipmentsPage, ShipmentsQuery>({
      queryFn: (query, { signal }) =>
        apiCall(
          apiClient.GET('/api/shipping/customers/{customerId}/shipments', {
            params: {
              path: { customerId: query.customerId },
              query: { filter: query.filter, page: query.page, pageSize: query.pageSize },
            },
            signal,
          }),
          mapShipmentsPage,
          shippingApiError,
        ),
      providesTags: (_result, _error, query) => [{ type: 'Shipments', id: query.customerId }],
    }),
    refreshShipmentStatus: build.mutation<Shipment, { id: string; customerId: string }>({
      queryFn: ({ id }, { signal }) =>
        apiCall(
          apiClient.POST('/api/shipping/shipments/{id}/refresh', {
            params: { path: { id } },
            signal,
          }),
          mapShipment,
          shippingApiError,
        ),
      invalidatesTags: (_result, error, { customerId }) =>
        error ? [] : [{ type: 'Shipments', id: customerId }],
    }),
    getShippingStatus: build.query<ShippingStatus, void>({
      queryFn: (_arg, { signal }) =>
        apiCall(
          apiClient.GET('/api/shipping/settings/status', { signal }),
          mapShippingStatus,
          shippingApiError,
        ),
      providesTags: ['ShippingStatus'],
    }),
  }),
});

export const {
  useGetCustomerAddressesQuery,
  useGetCustomerShipmentsQuery,
  useRefreshShipmentStatusMutation,
  useGetShippingStatusQuery,
} = shippingApi;
