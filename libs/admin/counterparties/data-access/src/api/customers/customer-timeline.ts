import { apiCall, apiClient } from '@admin/shared/api-client';

import { customerDetailTag } from '../../cache/customer-cache';
import { customerApiError } from '../../errors/customer-api-error';
import {
  mapCustomerHistoryPage,
  mapCustomerNotes,
} from '../../mappers/customers/customer-timeline.mapper';

import type { CustomerEndpointBuilder } from '../base/customer-endpoint-builder';
import type { CustomerHistoryPage, CustomerNote } from '@admin/counterparties/model';

export interface CustomerHistoryQuery {
  readonly customerId: string;
  readonly page: number;
}

/** «Історія змін» and «Нотатки» of a client card; a change of the client refreshes them (same tag). */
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
  };
}
