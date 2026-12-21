import { apiCall, apiClient } from '@admin/shared/api-client';

import { mapCustomerNames } from './customer-names.mapper';
import { changedCustomerTags, customerDetailTag } from '../../cache/customer-cache';
import { customerNamesApiError } from '../../errors/customer-names-api-error';
import { mapCustomerDetail } from '../../mappers/customers/customer-detail.mapper';

import type { CustomerEndpointBuilder } from '../base/customer-endpoint-builder';
import type { CustomerDetail, CustomerNames, LegalEntityDraft } from '@admin/counterparties/model';
import type { operations } from '@admin/shared/contracts';

/** Add (no `legalEntityId`) or change an entity: one requestId per attempt, kept on a retry. */
export interface SaveLegalEntityIntent {
  readonly customerId: string;
  readonly legalEntityId?: string;
  readonly revision: number;
  /** Already cleaned: see `cleanLegalEntityDraft`. */
  readonly draft: LegalEntityDraft;
  readonly requestId: string;
}

export interface DeleteLegalEntityIntent {
  readonly customerId: string;
  readonly legalEntityId: string;
  readonly revision: number;
  readonly requestId: string;
}

/** «Юридичні особи та назви» of a client (CP-004): the read of both lists and the changes of entities. */
export function customerLegalEntities(build: CustomerEndpointBuilder) {
  return {
    getCustomerNames: build.query<CustomerNames, string>({
      queryFn: (customerId, { signal }) =>
        apiCall(
          apiClient.GET('/api/counterparties/customers/{customerId}/names', {
            params: { path: { customerId } },
            signal,
          }),
          mapCustomerNames,
          customerNamesApiError,
        ),
      providesTags: (_result, _error, customerId) => [customerDetailTag(customerId)],
    }),
    saveLegalEntity: build.mutation<CustomerDetail, SaveLegalEntityIntent>({
      queryFn: ({ customerId, legalEntityId, revision, draft, requestId }, { signal }) => {
        const body = {
          requestId,
          expectedRevision: revision,
          input: {
            name: draft.name,
            taxCode: draft.taxCode || null,
            iban: draft.iban || null,
            address: draft.address || null,
            isPrimary: draft.isPrimary,
          },
        } satisfies operations['createCounterpartyLegalEntity']['requestBody']['content']['application/json'];
        return apiCall(
          legalEntityId
            ? apiClient.PUT(
                '/api/counterparties/customers/{customerId}/names/legal-entities/{legalEntityId}',
                { params: { path: { customerId, legalEntityId } }, body, signal },
              )
            : apiClient.POST('/api/counterparties/customers/{customerId}/names/legal-entities', {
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
    deleteLegalEntity: build.mutation<CustomerDetail, DeleteLegalEntityIntent>({
      queryFn: ({ customerId, legalEntityId, revision, requestId }, { signal }) =>
        apiCall(
          apiClient.DELETE(
            '/api/counterparties/customers/{customerId}/names/legal-entities/{legalEntityId}',
            {
              params: {
                path: { customerId, legalEntityId },
                query: { requestId, expectedRevision: revision },
              },
              signal,
            },
          ),
          mapCustomerDetail,
          customerNamesApiError,
        ),
      invalidatesTags: (_, error, { customerId }) => (error ? [] : changedCustomerTags(customerId)),
    }),
  };
}
