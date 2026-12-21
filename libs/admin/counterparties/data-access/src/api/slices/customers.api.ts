import { customerBaseApi } from '../base/customer-base-api';
import { customerFiles } from '../customer-files/customer-files';
import { customerAliases } from '../customer-names/customer-aliases';
import { customerLegalEntities } from '../customer-names/customer-legal-entities';
import { customerContacts } from '../customers/customer-contacts';
import { customerKeepinSync } from '../customers/customer-keepin-sync';
import { customerMerge } from '../customers/customer-merge';
import { customerMutations } from '../customers/customer-mutations';
import { customerQueries } from '../customers/customer-queries';
import { customerTimeline } from '../customers/customer-timeline';

export const customersApi = customerBaseApi.injectEndpoints({
  endpoints: (build) => ({
    ...customerQueries(build),
    ...customerMutations(build),
    ...customerContacts(build),
    ...customerMerge(build),
    ...customerKeepinSync(build),
    ...customerTimeline(build),
    ...customerFiles(build),
    ...customerLegalEntities(build),
    ...customerAliases(build),
  }),
});

export const {
  useListCustomersQuery,
  useGetCustomerQuery,
  useGetCustomerResponsiblesQuery,
  useCreateCustomerMutation,
  useReviseCustomerMutation,
  useSaveCustomerContactMutation,
  useMergeCustomersMutation,
  useSyncCustomersFromKeepinCrmMutation,
  useGetCustomerHistoryQuery,
  useGetCustomerNotesQuery,
  useAddCustomerNoteMutation,
  useEditCustomerNoteMutation,
  useDeleteCustomerNoteMutation,
  useGetCustomerFilesQuery,
  useUploadCustomerFileMutation,
  useDeleteCustomerFileMutation,
  useGetCustomerNamesQuery,
  useSaveLegalEntityMutation,
  useDeleteLegalEntityMutation,
  useSaveCustomerAliasMutation,
  useDeleteCustomerAliasMutation,
} = customersApi;
