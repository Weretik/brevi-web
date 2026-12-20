import { apiCall, apiClient } from '@admin/shared/api-client';

import { receivablesTag } from '../../cache/accounting-tags';
import { accountingApiError } from '../../errors/accounting-api-error';
import {
  mapCustomerOpeningBalance,
  mapCustomerSettlement,
} from '../../mappers/ledger/accounting-receivables.mapper';

import type { AccountingEndpointBuilder } from '../base/accounting-endpoint-builder';
import type {
  CustomerOpeningBalance,
  CustomerOpeningBalanceBody,
  CustomerSettlement,
} from '@admin/accounting/model';

/**
 * «Взаєморозрахунки» of a client card counted by the server (REC-001). A money movement here
 * refreshes it by tag; the card fetches it again on every visit for deals changed on «Угоди».
 */
export function customerSettlementEndpoints(build: AccountingEndpointBuilder) {
  return {
    getCustomerSettlement: build.query<CustomerSettlement, string>({
      queryFn: (customerId, { signal }) =>
        apiCall(
          apiClient.GET('/api/accounting/receivables/customers/{customerId}/settlement', {
            params: { path: { customerId } },
            signal,
          }),
          mapCustomerSettlement,
          accountingApiError,
        ),
      providesTags: [receivablesTag],
    }),
    setCustomerOpeningBalance: build.mutation<
      CustomerOpeningBalance,
      { customerId: string; body: CustomerOpeningBalanceBody }
    >({
      queryFn: ({ customerId, body }, { signal }) =>
        apiCall(
          apiClient.PUT('/api/accounting/receivables/customers/{customerId}/opening-balance', {
            params: { path: { customerId } },
            body,
            signal,
          }),
          mapCustomerOpeningBalance,
          accountingApiError,
        ),
      invalidatesTags: (_, error) => (error ? [] : [receivablesTag]),
    }),
  };
}
