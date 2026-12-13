import { apiCall, apiClient } from '@admin/shared/api-client';

import { telephonyApi, telephonyApiError } from './telephony-api';

/** Tying internal numbers to managers (R-09); every change refreshes the list and the client tabs' names. */
export const internalLinesApi = telephonyApi.injectEndpoints({
  endpoints: (build) => ({
    createInternalLine: build.mutation<string, { number: string; staffUserId: number }>({
      queryFn: (body, { signal }) =>
        apiCall(
          apiClient.POST('/api/telephony/lines', { body, signal }),
          (value) => value.id,
          telephonyApiError,
        ),
      invalidatesTags: (_result, error) => (error ? [] : ['InternalLines', 'CustomerCalls']),
    }),
    updateInternalLine: build.mutation<void, { id: string; staffUserId: number }>({
      queryFn: ({ id, staffUserId }, { signal }) =>
        apiCall(
          apiClient.PUT('/api/telephony/lines/{id}', {
            params: { path: { id } },
            body: { staffUserId },
            signal,
          }),
          () => undefined,
          telephonyApiError,
        ),
      invalidatesTags: (_result, error) => (error ? [] : ['InternalLines', 'CustomerCalls']),
    }),
    deleteInternalLine: build.mutation<void, string>({
      queryFn: (id, { signal }) =>
        apiCall(
          apiClient.DELETE('/api/telephony/lines/{id}', { params: { path: { id } }, signal }),
          () => undefined,
          telephonyApiError,
        ),
      invalidatesTags: (_result, error) => (error ? [] : ['InternalLines', 'CustomerCalls']),
    }),
  }),
});

export const {
  useCreateInternalLineMutation,
  useUpdateInternalLineMutation,
  useDeleteInternalLineMutation,
} = internalLinesApi;
