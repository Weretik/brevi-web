import { apiCall, apiClient } from '@admin/shared/api-client';

import { receivablesTag } from '../../cache/accounting-tags';
import { accountingApiError } from '../../errors/accounting-api-error';
import { mapReceivablesPolicy } from '../../mappers/ledger/accounting-receivables.mapper';

import type { AccountingEndpointBuilder } from '../base/accounting-endpoint-builder';
import type { ReceivablesPolicy, ReceivablesStartDateBody } from '@admin/accounting/model';

/** «Дата початку обліку боргів» (REC-001): one date for every client, set by the director. */
export function receivablesPolicyEndpoints(build: AccountingEndpointBuilder) {
  return {
    getReceivablesPolicy: build.query<ReceivablesPolicy, void>({
      queryFn: (_arg, { signal }) =>
        apiCall(
          apiClient.GET('/api/accounting/receivables/policy', { signal }),
          mapReceivablesPolicy,
          accountingApiError,
        ),
      providesTags: [receivablesTag],
    }),
    /** A new date changes every client's settlement: all of them are fetched again. */
    setReceivablesStartDate: build.mutation<ReceivablesPolicy, ReceivablesStartDateBody>({
      queryFn: (body, { signal }) =>
        apiCall(
          apiClient.PUT('/api/accounting/receivables/policy', { body, signal }),
          mapReceivablesPolicy,
          accountingApiError,
        ),
      invalidatesTags: (_, error) => (error ? [] : [receivablesTag]),
    }),
  };
}
