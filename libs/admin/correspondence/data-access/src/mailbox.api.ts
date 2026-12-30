import { apiCall, apiClient } from '@admin/shared/api-client';

import { correspondenceApiError, lettersBaseApi } from './letters-base-api';
import { mapConsentUrl, mapMailbox } from './letters-response';

import type { MyMailbox } from '@admin/correspondence/model';

/** The signed-in person's own work Gmail (MAIL-001 R-01). */
export const mailboxApi = lettersBaseApi.injectEndpoints({
  endpoints: (build) => ({
    getMyMailbox: build.query<MyMailbox, void>({
      queryFn: (_arg, { signal }) =>
        apiCall(
          apiClient.GET('/api/correspondence/mailbox', { signal }),
          mapMailbox,
          correspondenceApiError,
        ),
      providesTags: ['MyMailbox'],
    }),
    /** Answers the Google page to open. */
    connectMyMailbox: build.mutation<string, void>({
      queryFn: (_arg, { signal }) =>
        apiCall(
          apiClient.POST('/api/correspondence/mailbox/connect', { signal }),
          mapConsentUrl,
          correspondenceApiError,
        ),
    }),
    disconnectMyMailbox: build.mutation<void, void>({
      queryFn: (_arg, { signal }) =>
        apiCall(
          apiClient.DELETE('/api/correspondence/mailbox', { signal }),
          undefined,
          correspondenceApiError,
        ),
      invalidatesTags: (_result, error) => (error ? [] : ['MyMailbox']),
    }),
  }),
});

export const { useGetMyMailboxQuery, useConnectMyMailboxMutation, useDisconnectMyMailboxMutation } =
  mailboxApi;
