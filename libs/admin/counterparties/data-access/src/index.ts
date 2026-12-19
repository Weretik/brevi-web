export {
  useListCustomersQuery,
  useGetCustomerQuery,
  useCreateCustomerMutation,
  useReviseCustomerMutation,
  useSaveCustomerContactMutation,
  useMergeCustomersMutation,
  useSyncCustomersFromKeepinCrmMutation,
  useGetCustomerHistoryQuery,
  useGetCustomerNotesQuery,
  useAddCustomerNoteMutation,
  useGetCustomerFilesQuery,
  useUploadCustomerFileMutation,
  useDeleteCustomerFileMutation,
} from './api/slices/customers.api';
export { customerFileContentUrl } from './api/customer-files/customer-file-links';
export {
  useCreateSupplierMutation,
  useDeleteSupplierMutation,
  useListSuppliersQuery,
  useSyncSuppliersFromKeepinCrmMutation,
  useUpdateSupplierBreviFieldsMutation,
  useUpdateSupplierMutation,
} from './api/slices/suppliers.api';
