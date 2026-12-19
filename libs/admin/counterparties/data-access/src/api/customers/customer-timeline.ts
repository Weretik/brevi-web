import { apiCall, apiClient } from '@admin/shared/api-client';

import { changedCustomerTags, customerDetailTag } from '../../cache/customer-cache';
import { customerApiError } from '../../errors/customer-api-error';
import { mapCustomerDetail } from '../../mappers/customers/customer-detail.mapper';
import {
  mapCustomerHistoryPage,
  mapCustomerNotes,
} from '../../mappers/customers/customer-timeline.mapper';

import type { CustomerEndpointBuilder } from '../base/customer-endpoint-builder';
import type {
  CustomerDetail,
  CustomerHistoryPage,
  CustomerNote,
} from '@admin/counterparties/model';
import type { operations } from '@admin/shared/contracts';

/** «Додати нотатку»: one requestId per attempt, kept on a retry of the same text. */
export interface AddCustomerNoteIntent {
  readonly customerId: string;
  readonly text: string;
  readonly requestId: string;
}

/** «Редагувати» a note (правка 19.12 п.3): the new text; one requestId per attempt. */
export interface EditCustomerNoteIntent extends AddCustomerNoteIntent {
  readonly noteId: string;
}

/** «Видалити» a note: needs the Delete action of «Контрагенти». */
export interface DeleteCustomerNoteIntent {
  readonly customerId: string;
  readonly noteId: string;
  readonly requestId: string;
}

export interface CustomerHistoryQuery {
  readonly customerId: string;
  readonly page: number;
}

/**
 * «Історія змін» and «Нотатки» of a client card, «Додати», «Редагувати» and «Видалити» a note; a
 * change of the client refreshes them (same tag).
 */
export function customerTimeline(build: CustomerEndpointBuilder) {
  return {
    getCustomerHistory: build.query<CustomerHistoryPage, CustomerHistoryQuery>({
      queryFn: ({ customerId, page }, { signal }) =>
        apiCall(
          apiClient.GET('/api/counterparties/customers/{customerId}/history', {
            params: { path: { customerId }, query: { page, pageSize: 20 } },
            signal,
          }),
          mapCustomerHistoryPage,
          customerApiError,
        ),
      providesTags: (_result, _error, { customerId }) => [customerDetailTag(customerId)],
    }),
    getCustomerNotes: build.query<CustomerNote[], string>({
      queryFn: (customerId, { signal }) =>
        apiCall(
          apiClient.GET('/api/counterparties/customers/{customerId}/notes', {
            params: { path: { customerId } },
            signal,
          }),
          mapCustomerNotes,
          customerApiError,
        ),
      providesTags: (_result, _error, customerId) => [customerDetailTag(customerId)],
    }),
    addCustomerNote: build.mutation<CustomerDetail, AddCustomerNoteIntent>({
      queryFn: ({ customerId, text, requestId }, { signal }) =>
        apiCall(
          apiClient.POST('/api/counterparties/customers/{customerId}/notes', {
            params: { path: { customerId } },
            body: {
              requestId,
              text: text.trim(),
            } satisfies operations['addCounterpartyCustomerNote']['requestBody']['content']['application/json'],
            signal,
          }),
          mapCustomerDetail,
          customerApiError,
        ),
      invalidatesTags: (_, error, { customerId }) => (error ? [] : changedCustomerTags(customerId)),
    }),
    editCustomerNote: build.mutation<CustomerDetail, EditCustomerNoteIntent>({
      queryFn: ({ customerId, noteId, text, requestId }, { signal }) =>
        apiCall(
          apiClient.PUT('/api/counterparties/customers/{customerId}/notes/{noteId}', {
            params: { path: { customerId, noteId } },
            body: {
              requestId,
              text: text.trim(),
            } satisfies operations['editCounterpartyCustomerNote']['requestBody']['content']['application/json'],
            signal,
          }),
          mapCustomerDetail,
          customerApiError,
        ),
      invalidatesTags: (_, error, { customerId }) => (error ? [] : changedCustomerTags(customerId)),
    }),
    deleteCustomerNote: build.mutation<CustomerDetail, DeleteCustomerNoteIntent>({
      queryFn: ({ customerId, noteId, requestId }, { signal }) =>
        apiCall(
          apiClient.DELETE('/api/counterparties/customers/{customerId}/notes/{noteId}', {
            params: { path: { customerId, noteId }, query: { requestId } },
            signal,
          }),
          mapCustomerDetail,
          customerApiError,
        ),
      invalidatesTags: (_, error, { customerId }) => (error ? [] : changedCustomerTags(customerId)),
    }),
  };
}
