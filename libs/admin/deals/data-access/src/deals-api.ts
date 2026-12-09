import { adminApi, apiCall, apiClient, toAdminApiError } from '@admin/shared/api-client';

import { mapDealDetail, mapDealsImportResult, mapDealsPage } from './deals-response';

import type { DealDetail, DealsImportResult, DealsPage, DealsQuery } from '@admin/deals/model';
import type { AdminApiError } from '@admin/shared/api-client';

/**
 * 409 (another import runs) and 503 (KeepinCRM failed, nothing changed) carry the server's Ukrainian
 * text in `detail`; it is shown as it is.
 */
export function dealsApiError(value: unknown): AdminApiError {
  return toAdminApiError(value, {
    unauthorized: 'Немає прав на «Угоди».',
    notFound: 'Угоду не знайдено.',
    badRequest: 'Перевірте пошук і фільтри.',
  });
}

const dealsApiBase = adminApi.enhanceEndpoints({ addTagTypes: ['DealList', 'Deal'] });

/** «Угоди» (DEAL-001): read only; the import refreshes every list and card. */
export const dealsApi = dealsApiBase.injectEndpoints({
  endpoints: (build) => ({
    getDeals: build.query<DealsPage, DealsQuery>({
      queryFn: (query, { signal }) =>
        apiCall(
          apiClient.GET('/api/deals', {
            params: {
              query: {
                page: query.page,
                pageSize: query.pageSize,
                search: query.search,
                stage: query.stage,
                customerId: query.customerId,
              },
            },
            signal,
          }),
          mapDealsPage,
          dealsApiError,
        ),
      providesTags: [{ type: 'DealList', id: 'LIST' }],
    }),
    getDeal: build.query<DealDetail, string>({
      queryFn: (id, { signal }) =>
        apiCall(
          apiClient.GET('/api/deals/{id}', { params: { path: { id } }, signal }),
          mapDealDetail,
          dealsApiError,
        ),
      providesTags: (_result, _error, id) => [{ type: 'Deal', id }],
    }),
    importDealsFromKeepinCrm: build.mutation<DealsImportResult, void>({
      queryFn: (_arg, { signal }) =>
        apiCall(
          apiClient.POST('/api/deals/keepincrm-import', { signal }),
          mapDealsImportResult,
          dealsApiError,
        ),
      invalidatesTags: (_result, error) => (error ? [] : ['DealList', 'Deal']),
    }),
  }),
});

export const { useGetDealsQuery, useGetDealQuery, useImportDealsFromKeepinCrmMutation } = dealsApi;
