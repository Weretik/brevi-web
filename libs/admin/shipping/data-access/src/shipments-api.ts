import { apiCall, apiClient } from '@admin/shared/api-client';

import { shippingApi, shippingApiError } from './shipping-api';
import { mapShipment, shipmentBody } from './shipping-response';

import type { Shipment, ShipmentForm } from '@admin/shipping/model';

type Target = { customerId: string };
const changed = (error: unknown, { customerId }: Target) =>
  error ? [] : [{ type: 'Shipments' as const, id: customerId }, 'ShippingStatus' as const];

/** Changes of the client's waybills (R-03, R-04); each refreshes the client's list. */
export const shipmentsApi = shippingApi.injectEndpoints({
  endpoints: (build) => ({
    /** «Додати ТТН»: `requestId` is kept while the same values are retried (idempotency rules). */
    createShipment: build.mutation<Shipment, Target & { form: ShipmentForm; requestId: string }>({
      queryFn: ({ customerId, form, requestId }, { signal }) =>
        apiCall(
          apiClient.POST('/api/shipping/customers/{customerId}/shipments', {
            params: { path: { customerId } },
            body: { ...shipmentBody(form), requestId },
            signal,
          }),
          mapShipment,
          shippingApiError,
        ),
      invalidatesTags: (_result, error, arg) => changed(error, arg),
    }),
    updateShipment: build.mutation<Shipment, Target & { id: string; form: ShipmentForm }>({
      queryFn: ({ id, form }, { signal }) =>
        apiCall(
          apiClient.PUT('/api/shipping/shipments/{id}', {
            params: { path: { id } },
            body: shipmentBody(form),
            signal,
          }),
          mapShipment,
          shippingApiError,
        ),
      invalidatesTags: (_result, error, arg) => changed(error, arg),
    }),
    deleteShipment: build.mutation<void, Target & { id: string }>({
      queryFn: ({ id }, { signal }) =>
        apiCall(
          apiClient.DELETE('/api/shipping/shipments/{id}', { params: { path: { id } }, signal }),
          () => undefined,
          shippingApiError,
        ),
      invalidatesTags: (_result, error, arg) => changed(error, arg),
    }),
  }),
});

export const { useCreateShipmentMutation, useUpdateShipmentMutation, useDeleteShipmentMutation } =
  shipmentsApi;
