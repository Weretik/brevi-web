import { customerBaseApi } from '../base/customer-base-api';
import { customerContacts } from '../customers/customer-contacts';
import { customerKeepinSync } from '../customers/customer-keepin-sync';
import { customerMerge } from '../customers/customer-merge';
import { customerMutations } from '../customers/customer-mutations';
import { customerQueries } from '../customers/customer-queries';

export const customersApi = customerBaseApi.injectEndpoints({
  endpoints: (build) => ({
    ...customerQueries(build),
    ...customerMutations(build),
    ...customerContacts(build),
    ...customerMerge(build),
    ...customerKeepinSync(build),
  }),
});

export const {
  useListCustomersQuery,
  useGetCustomerQuery,
  useCreateCustomerMutation,
  useReviseCustomerMutation,
  useSaveCustomerContactMutation,
  useMergeCustomersMutation,
  useSyncCustomersFromKeepinCrmMutation,
} = customersApi;
