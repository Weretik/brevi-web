import { adminApi, apiCall, apiClient, toAdminApiError } from '@admin/shared/api-client';

import {
  mapCustomerCalls,
  mapInternalLines,
  mapRecordingUrl,
  mapTelephonyStaff,
  mapTelephonyStatus,
} from './telephony-response';

import type { AdminApiError } from '@admin/shared/api-client';
import type {
  CustomerCallsPage,
  CustomerCallsQuery,
  InternalLines,
  TelephonyStaffMember,
  TelephonyStatus,
} from '@admin/telephony/model';

/** 409 (no recording, number taken) and 503 (Binotel not connected or failing) carry the server's Ukrainian text. */
export function telephonyApiError(value: unknown): AdminApiError {
  return toAdminApiError(value, {
    unauthorized: 'Немає прав на дзвінки.',
    notFound: 'Не знайдено.',
    badRequest: 'Перевірте введені дані.',
  });
}

const telephonyApiBase = adminApi.enhanceEndpoints({
  addTagTypes: ['CustomerCalls', 'InternalLines', 'TelephonyStatus'],
});

/** «Дзвінки» (TEL-001): the client card tab, «Слухати» and «Телефонія Binotel». */
export const telephonyApi = telephonyApiBase.injectEndpoints({
  endpoints: (build) => ({
    getCustomerCalls: build.query<CustomerCallsPage, CustomerCallsQuery>({
      queryFn: (query, { signal }) =>
        apiCall(
          apiClient.GET('/api/telephony/customers/{customerId}/calls', {
            params: {
              path: { customerId: query.customerId },
              query: { kind: query.kind, page: query.page, pageSize: query.pageSize },
            },
            signal,
          }),
          mapCustomerCalls,
          telephonyApiError,
        ),
      providesTags: [{ type: 'CustomerCalls', id: 'LIST' }],
    }),
    getCallRecording: build.mutation<string, string>({
      queryFn: (id, { signal }) =>
        apiCall(
          apiClient.GET('/api/telephony/calls/{id}/recording', {
            params: { path: { id } },
            signal,
          }),
          mapRecordingUrl,
          telephonyApiError,
        ),
    }),
    getTelephonyStatus: build.query<TelephonyStatus, void>({
      queryFn: (_arg, { signal }) =>
        apiCall(
          apiClient.GET('/api/telephony/status', { signal }),
          mapTelephonyStatus,
          telephonyApiError,
        ),
      providesTags: ['TelephonyStatus'],
    }),
    getInternalLines: build.query<InternalLines, void>({
      queryFn: (_arg, { signal }) =>
        apiCall(
          apiClient.GET('/api/telephony/lines', { signal }),
          mapInternalLines,
          telephonyApiError,
        ),
      providesTags: ['InternalLines'],
    }),
    getTelephonyStaff: build.query<TelephonyStaffMember[], void>({
      queryFn: (_arg, { signal }) =>
        apiCall(
          apiClient.GET('/api/telephony/lines/staff', { signal }),
          mapTelephonyStaff,
          telephonyApiError,
        ),
    }),
  }),
});

export const {
  useGetCustomerCallsQuery,
  useGetCallRecordingMutation,
  useGetTelephonyStatusQuery,
  useGetInternalLinesQuery,
  useGetTelephonyStaffQuery,
} = telephonyApi;
