import { apiCall, apiClient } from '@admin/shared/api-client';

import { correspondenceApiError, letterLists, lettersBaseApi } from './letters-base-api';
import { mapLetter, mapUnsortedLetters } from './letters-response';

import type {
  LetterCard,
  LetterDetail,
  UnsortedLettersPage,
  UnsortedLettersQuery,
} from '@admin/correspondence/model';

/** «Нерозібрані листи» of the signed-in person's mailbox (MAIL-001 R-08, R-09). */
export const unsortedLettersApi = lettersBaseApi.injectEndpoints({
  endpoints: (build) => ({
    getUnsortedLetters: build.query<UnsortedLettersPage, UnsortedLettersQuery>({
      queryFn: ({ hidden, search, page, pageSize }, { signal }) =>
        apiCall(
          apiClient.GET('/api/correspondence/unsorted', {
            params: { query: { hidden, search: search || undefined, page, pageSize } },
            signal,
          }),
          mapUnsortedLetters,
          correspondenceApiError,
        ),
      providesTags: [letterLists[1]],
    }),
    getUnsortedLetter: build.query<LetterDetail, string>({
      queryFn: (id, { signal }) =>
        apiCall(
          apiClient.GET('/api/correspondence/unsorted/{id}', { params: { path: { id } }, signal }),
          mapLetter,
          correspondenceApiError,
        ),
    }),
    attachLetter: build.mutation<void, { id: string; card: LetterCard }>({
      queryFn: ({ id, card }, { signal }) =>
        apiCall(
          apiClient.POST('/api/correspondence/unsorted/{id}/attach', {
            params: { path: { id } },
            body: card,
            signal,
          }),
          undefined,
          correspondenceApiError,
        ),
      invalidatesTags: (_result, error) => (error ? [] : letterLists),
    }),
    hideLetters: build.mutation<void, readonly string[]>({
      queryFn: (ids, { signal }) =>
        apiCall(
          apiClient.POST('/api/correspondence/unsorted/hide', {
            body: { letterIds: [...ids] },
            signal,
          }),
          undefined,
          correspondenceApiError,
        ),
      invalidatesTags: (_result, error) => (error ? [] : letterLists),
    }),
    returnLetters: build.mutation<void, readonly string[]>({
      queryFn: (ids, { signal }) =>
        apiCall(
          apiClient.POST('/api/correspondence/unsorted/return', {
            body: { letterIds: [...ids] },
            signal,
          }),
          undefined,
          correspondenceApiError,
        ),
      invalidatesTags: (_result, error) => (error ? [] : letterLists),
    }),
  }),
});

export const {
  useGetUnsortedLettersQuery,
  useGetUnsortedLetterQuery,
  useAttachLetterMutation,
  useHideLettersMutation,
  useReturnLettersMutation,
} = unsortedLettersApi;
