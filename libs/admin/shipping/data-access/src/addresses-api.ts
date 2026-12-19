import { apiCall, apiClient } from '@admin/shared/api-client';

import { shippingApi, shippingApiError } from './shipping-api';
import { addressBody, mapAddress } from './shipping-response';

import type { AddressForm, DeliveryAddress } from '@admin/shipping/model';

type Target = { customerId: string };
const changed = (error: unknown, { customerId }: Target) =>
  error ? [] : [{ type: 'DeliveryAddresses' as const, id: customerId }];

/** Changes of the client's delivery addresses (R-01, R-02); each refreshes the client's list. */
export const addressesApi = shippingApi.injectEndpoints({
  endpoints: (build) => ({
    /** «Додати адресу»: `requestId` is kept while the same values are retried (idempotency rules). */
    createDeliveryAddress: build.mutation<
      DeliveryAddress,
      Target & { form: AddressForm; requestId: string }
    >({
      queryFn: ({ customerId, form, requestId }, { signal }) =>
        apiCall(
          apiClient.POST('/api/shipping/customers/{customerId}/addresses', {
            params: { path: { customerId } },
            body: { ...addressBody(form), requestId },
            signal,
          }),
          mapAddress,
          shippingApiError,
        ),
      invalidatesTags: (_result, error, arg) => changed(error, arg),
    }),
    updateDeliveryAddress: build.mutation<
      DeliveryAddress,
      Target & { id: string; form: AddressForm }
    >({
      queryFn: ({ id, form }, { signal }) =>
        apiCall(
          apiClient.PUT('/api/shipping/addresses/{id}', {
            params: { path: { id } },
            body: addressBody(form),
            signal,
          }),
          mapAddress,
          shippingApiError,
        ),
      invalidatesTags: (_result, error, arg) => changed(error, arg),
    }),
    setDefaultDeliveryAddress: build.mutation<void, Target & { id: string }>({
      queryFn: ({ id }, { signal }) =>
        apiCall(
          apiClient.POST('/api/shipping/addresses/{id}/default', {
            params: { path: { id } },
            signal,
          }),
          () => undefined,
          shippingApiError,
        ),
      invalidatesTags: (_result, error, arg) => changed(error, arg),
    }),
    deleteDeliveryAddress: build.mutation<void, Target & { id: string }>({
      queryFn: ({ id }, { signal }) =>
        apiCall(
          apiClient.DELETE('/api/shipping/addresses/{id}', { params: { path: { id } }, signal }),
          () => undefined,
          shippingApiError,
        ),
      invalidatesTags: (_result, error, arg) => changed(error, arg),
    }),
  }),
});

export const {
  useCreateDeliveryAddressMutation,
  useUpdateDeliveryAddressMutation,
  useSetDefaultDeliveryAddressMutation,
  useDeleteDeliveryAddressMutation,
} = addressesApi;
