import { adminApi, apiCall, apiClient, toAdminApiError } from '@admin/shared/api-client';

import {
  mapDealDetail,
  mapDealOptions,
  mapDealsImportResult,
  mapDealsPage,
} from './deals-response';

import type {
  DealDetail,
  DealInput,
  DealOptions,
  DealsImportResult,
  DealsPage,
  DealsQuery,
} from '@admin/deals/model';
import type { AdminApiError } from '@admin/shared/api-client';

/**
 * 409 (another import runs, a stale deal, a repeated request with other data) and 503 (KeepinCRM
 * failed, nothing changed) carry the server's Ukrainian text in `detail`; it is shown as it is.
 */
export function dealsApiError(value: unknown): AdminApiError {
  return toAdminApiError(value, {
    unauthorized: 'Немає прав на «Угоди».',
    notFound: 'Угоду не знайдено.',
    badRequest: 'Перевірте поля угоди.',
  });
}

const dealsApiBase = adminApi.enhanceEndpoints({ addTagTypes: ['DealList', 'Deal'] });

/** «Угоди» (DEAL-001, DEAL-002): a save or the import refreshes every list and the card. */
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
    getDealOptions: build.query<DealOptions, void>({
      queryFn: (_arg, { signal }) =>
        apiCall(apiClient.GET('/api/deals/options', { signal }), mapDealOptions, dealsApiError),
      providesTags: [{ type: 'DealList', id: 'OPTIONS' }],
    }),
    /** «Нова угода»: `requestId` is kept while the same values are retried (idempotency rules). */
    createDeal: build.mutation<DealDetail, { input: DealInput; requestId: string }>({
      queryFn: ({ input, requestId }, { signal }) =>
        apiCall(
          apiClient.POST('/api/deals', { body: { ...input, requestId }, signal }),
          mapDealDetail,
          dealsApiError,
        ),
      invalidatesTags: (_result, error) => (error ? [] : ['DealList']),
    }),
    editDeal: build.mutation<DealDetail, { id: string; version: number; input: DealInput }>({
      queryFn: ({ id, version, input }, { signal }) =>
        apiCall(
          apiClient.PUT('/api/deals/{id}', {
            params: { path: { id } },
            body: { ...input, version },
            signal,
          }),
          mapDealDetail,
          dealsApiError,
        ),
      invalidatesTags: (_result, error, { id }) =>
        error ? [] : ['DealList', { type: 'Deal', id }],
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

export const {
  useGetDealsQuery,
  useGetDealQuery,
  useGetDealOptionsQuery,
  useCreateDealMutation,
  useEditDealMutation,
  useImportDealsFromKeepinCrmMutation,
} = dealsApi;
