import { apiCall, apiClient } from '@admin/shared/api-client';

import { changedCustomerTags } from '../../cache/customer-cache';
import { customerNamesApiError } from '../../errors/customer-names-api-error';
import { mapCustomerDetail } from '../../mappers/customers/customer-detail.mapper';

import type { CustomerEndpointBuilder } from '../base/customer-endpoint-builder';
import type { CustomerDetail } from '@admin/counterparties/model';
import type { operations } from '@admin/shared/contracts';

/** Add (no `aliasId`) or change another name of a client: one requestId per attempt. */
export interface SaveCustomerAliasIntent {
  readonly customerId: string;
  readonly aliasId?: string;
  readonly revision: number;
  readonly name: string;
  readonly requestId: string;
}

export interface DeleteCustomerAliasIntent {
  readonly customerId: string;
  readonly aliasId: string;
  readonly revision: number;
  readonly requestId: string;
}

/** Changes of «Інші назви» of a client (CP-004); the list itself comes with the legal entities. */
export function customerAliases(build: CustomerEndpointBuilder) {
  return {
    saveCustomerAlias: build.mutation<CustomerDetail, SaveCustomerAliasIntent>({
      queryFn: ({ customerId, aliasId, revision, name, requestId }, { signal }) => {
        const body = {
          requestId,
          expectedRevision: revision,
          name: name.trim(),
        } satisfies operations['createCounterpartyCustomerAlias']['requestBody']['content']['application/json'];
        return apiCall(
          aliasId
            ? apiClient.PUT('/api/counterparties/customers/{customerId}/names/aliases/{aliasId}', {
                params: { path: { customerId, aliasId } },
                body,
                signal,
              })
            : apiClient.POST('/api/counterparties/customers/{customerId}/names/aliases', {
                params: { path: { customerId } },
                body,
                signal,
              }),
          mapCustomerDetail,
          customerNamesApiError,
        );
      },
      invalidatesTags: (_, error, { customerId }) => (error ? [] : changedCustomerTags(customerId)),
    }),
    deleteCustomerAlias: build.mutation<CustomerDetail, DeleteCustomerAliasIntent>({
      queryFn: ({ customerId, aliasId, revision, requestId }, { signal }) =>
        apiCall(
          apiClient.DELETE('/api/counterparties/customers/{customerId}/names/aliases/{aliasId}', {
            params: {
              path: { customerId, aliasId },
              query: { requestId, expectedRevision: revision },
            },
            signal,
          }),
          mapCustomerDetail,
          customerNamesApiError,
        ),
      invalidatesTags: (_, error, { customerId }) => (error ? [] : changedCustomerTags(customerId)),
    }),
  };
}
