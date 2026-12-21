import { apiCall, apiClient } from '@admin/shared/api-client';

import { customerListTag, customerDetailTag } from '../../cache/customer-cache';
import { customerApiError } from '../../errors/customer-api-error';
import { mapCustomerDetail } from '../../mappers/customers/customer-detail.mapper';
import { mapCustomerPage } from '../../mappers/customers/customer-page.mapper';

import type { CustomerListQuery } from '../../models/customer-list-query';
import type { CustomerEndpointBuilder } from '../base/customer-endpoint-builder';
import type {
  CustomerDetail,
  CustomerPage,
  CustomerResponsibleOption,
} from '@admin/counterparties/model';

export function customerQueries(build: CustomerEndpointBuilder) {
  return {
    listCustomers: build.query<CustomerPage, CustomerListQuery>({
      queryFn: (params, { signal }) =>
        apiCall(
          apiClient.GET('/api/counterparties/customers', { params: { query: params }, signal }),
          mapCustomerPage,
          customerApiError,
        ),
      providesTags: (result) => [
        customerListTag,
        ...(result?.rows.map((row) => customerDetailTag(row.publicId)) ?? []),
      ],
    }),
    getCustomer: build.query<CustomerDetail, string>({
      queryFn: (id, { signal }) =>
        apiCall(
          apiClient.GET('/api/counterparties/customers/{customerId}', {
            params: { path: { customerId: id } },
            signal,
          }),
          mapCustomerDetail,
          customerApiError,
        ),
      providesTags: (_result, _error, id) => [customerDetailTag(id)],
    }),
    /** «Відповідальний менеджер» choices: active managers and admins (п.29). */
    getCustomerResponsibles: build.query<CustomerResponsibleOption[], void>({
      queryFn: (_arg, { signal }) =>
        apiCall(
          apiClient.GET('/api/counterparties/customers/responsibles', { signal }),
          (rows) => rows.map((row) => ({ id: row.id, name: row.name })),
          customerApiError,
        ),
    }),
  };
}
