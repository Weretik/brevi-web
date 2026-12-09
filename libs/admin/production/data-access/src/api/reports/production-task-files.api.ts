import { apiCall, apiClient, apiRequest } from '@admin/shared/api-client';

import { productionFileErrors, toProductionApiError } from '../../errors/production-api-error';
import { mapProductionTaskFilePage } from '../../mappers/reports/production-task-file.mapper';
import { productionBaseApi } from '../base/production-base-api';

import type { ProductionTaskFilePage, ProductionTaskFileQuery } from '@admin/production/model';

const errors = (response: unknown) => toProductionApiError(response, productionFileErrors);

/** «Медіатека › Файли виробничих завдань»: a read-only list of every task's files (CAT-020, 2026-12-09). */
export const productionTaskFilesApi = productionBaseApi.injectEndpoints({
  endpoints: (build) => ({
    getProductionTaskFiles: build.query<ProductionTaskFilePage, ProductionTaskFileQuery>({
      queryFn: ({ search, type, page, pageSize }, { signal }) =>
        apiCall(
          apiClient.GET('/api/production/files', {
            params: {
              query: {
                ...(search.trim() ? { search: search.trim() } : {}),
                ...(type ? { type } : {}),
                page,
                pageSize,
              },
            },
            signal,
          }),
          mapProductionTaskFilePage,
          errors,
        ),
    }),
  }),
});

export const { useGetProductionTaskFilesQuery } = productionTaskFilesApi;

/**
 * The bytes of a task's PDF or picture for the viewer: the CDN sends no CORS headers, so the Admin reads them through
 * the API with the session.
 */
export function fetchProductionTaskFileContent(id: number): Promise<Blob> {
  return apiRequest(
    apiClient.GET('/api/production/files/{id}/content', {
      params: { path: { id } },
      parseAs: 'blob',
    }),
  );
}
