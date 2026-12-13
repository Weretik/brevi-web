import { apiCall, apiClient } from '@admin/shared/api-client';

import { customerListTag } from '../../cache/customer-cache';
import { customerApiError } from '../../errors/customer-api-error';
import { mapCustomerKeepinSyncResult } from '../../mappers/customers/customer-keepin-sync.mapper';

import type { CustomerEndpointBuilder } from '../base/customer-endpoint-builder';
import type { CustomerKeepinSyncResult } from '@admin/counterparties/model';
import type { operations } from '@admin/shared/contracts';

type Body = NonNullable<
  operations['syncCounterpartyCustomersFromKeepinCrm']['requestBody']
>['content']['application/json'];

export function customerKeepinSync(build: CustomerEndpointBuilder) {
  return {
    /** «Оновити з KeepinCRM»: the daily refresh, applied, never deleting. */
    syncCustomersFromKeepinCrm: build.mutation<CustomerKeepinSyncResult, void>({
      queryFn: (_arg, { signal }) =>
        apiCall(
          apiClient.POST('/api/counterparties/customers/keepin-sync', {
            body: { dryRun: false, removeUnlinked: false } satisfies Body,
            signal,
          }),
          mapCustomerKeepinSyncResult,
          customerApiError,
        ),
      invalidatesTags: (_, error) => (error ? [] : [customerListTag]),
    }),
  };
}
