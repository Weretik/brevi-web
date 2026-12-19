import { apiCall, apiClient, formDataBody } from '@admin/shared/api-client';

import { customerFileApiError, mapCustomerFile, mapCustomerFiles } from './customer-file.mapper';
import { customerFilesTag } from '../../cache/customer-cache';

import type { CustomerEndpointBuilder } from '../base/customer-endpoint-builder';
import type { CustomerFile } from '@admin/counterparties/model';

export interface CustomerFileUpload {
  readonly customerId: string;
  readonly file: File;
}

export interface CustomerFileDelete {
  readonly customerId: string;
  readonly fileId: string;
}

/** «Файли» of a client card (CP-003): list, upload one file per request, delete. */
export function customerFiles(build: CustomerEndpointBuilder) {
  return {
    getCustomerFiles: build.query<CustomerFile[], string>({
      queryFn: (customerId, { signal }) =>
        apiCall(
          apiClient.GET('/api/counterparties/customers/{customerId}/files', {
            params: { path: { customerId } },
            signal,
          }),
          mapCustomerFiles,
          customerFileApiError,
        ),
      providesTags: (_result, _error, customerId) => [customerFilesTag(customerId)],
    }),
    uploadCustomerFile: build.mutation<CustomerFile, CustomerFileUpload>({
      queryFn: ({ customerId, file }, { signal }) =>
        apiCall(
          apiClient.POST('/api/counterparties/customers/{customerId}/files', {
            params: { path: { customerId } },
            ...formDataBody({ file }),
            signal,
          }),
          mapCustomerFile,
          customerFileApiError,
        ),
      invalidatesTags: (_result, error, { customerId }) =>
        error ? [] : [customerFilesTag(customerId)],
    }),
    deleteCustomerFile: build.mutation<void, CustomerFileDelete>({
      queryFn: ({ customerId, fileId }, { signal }) =>
        apiCall(
          apiClient.DELETE('/api/counterparties/customers/{customerId}/files/{fileId}', {
            params: { path: { customerId, fileId } },
            signal,
          }),
          undefined,
          customerFileApiError,
        ),
      invalidatesTags: (_result, error, { customerId }) =>
        error ? [] : [customerFilesTag(customerId)],
    }),
  };
}
