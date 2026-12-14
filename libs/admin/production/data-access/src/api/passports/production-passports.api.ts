import { apiCall, apiClient, apiRequest } from '@admin/shared/api-client';

import { productionOrderErrors, toProductionApiError } from '../../errors/production-api-error';
import { mapProductionOrderPassports } from '../../mappers/orders/card/production-passports.mapper';
import { productionBaseApi } from '../base/production-base-api';

import type { ItemPassportInfo } from '@admin/production/model';

const errors = (response: unknown) => toProductionApiError(response, productionOrderErrors);

/** Which item of an order has a model passport, for «Друк завдання + паспорт моделі». */
export const productionPassportsApi = productionBaseApi.injectEndpoints({
  endpoints: (build) => ({
    getProductionOrderPassports: build.query<ItemPassportInfo[], number>({
      queryFn: (id, { signal }) =>
        apiCall(
          apiClient.GET('/api/production/orders/{id}/passports', {
            params: { path: { id } },
            signal,
          }),
          mapProductionOrderPassports,
          errors,
        ),
      providesTags: (_result, _error, id) => [{ type: 'ProductionOrder', id }],
    }),
  }),
});

export const { useGetProductionOrderPassportsQuery } = productionPassportsApi;

/**
 * The PDF of an item's model passport. The CDN sends no CORS headers, so the Admin reads it through the API with
 * the session.
 */
export function fetchProductionItemPassport(
  orderId: number,
  itemId: number,
  signal?: AbortSignal,
): Promise<Blob> {
  return apiRequest(
    apiClient.GET('/api/production/orders/{id}/items/{itemId}/passport', {
      params: { path: { id: orderId, itemId } },
      parseAs: 'blob',
      signal,
    }),
  );
}
