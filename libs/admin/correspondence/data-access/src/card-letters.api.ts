import { apiCall, apiClient } from '@admin/shared/api-client';

import { correspondenceApiError, letterLists, lettersBaseApi } from './letters-base-api';
import { mapCardLetters, mapLetter } from './letters-response';

import type {
  CardLettersPage,
  CardLettersQuery,
  LetterCard,
  LetterDetail,
} from '@admin/correspondence/model';

/** «Листування» of a client or lead card (MAIL-001 R-06, R-07). */
export const cardLettersApi = lettersBaseApi.injectEndpoints({
  endpoints: (build) => ({
    getCardLetters: build.query<CardLettersPage, CardLettersQuery>({
      queryFn: ({ card, kind, page, pageSize }, { signal }) => {
        const query = { direction: kind === 'all' ? undefined : kind, page, pageSize };
        return apiCall(
          'customerId' in card
            ? apiClient.GET('/api/correspondence/customers/{customerId}/letters', {
                params: { path: { customerId: card.customerId }, query },
                signal,
              })
            : apiClient.GET('/api/correspondence/leads/{leadId}/letters', {
                params: { path: { leadId: card.leadId }, query },
                signal,
              }),
          mapCardLetters,
          correspondenceApiError,
        );
      },
      providesTags: [letterLists[0]],
    }),
    getCardLetter: build.query<LetterDetail, { id: string; card: LetterCard }>({
      queryFn: ({ id, card }, { signal }) =>
        apiCall(
          apiClient.GET('/api/correspondence/letters/{id}', {
            params: { path: { id }, query: card },
            signal,
          }),
          mapLetter,
          correspondenceApiError,
        ),
    }),
  }),
});

export const { useGetCardLettersQuery, useGetCardLetterQuery } = cardLettersApi;
