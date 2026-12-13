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
} from './api/slices/customers.api';
export {
  useCreateSupplierMutation,
  useDeleteSupplierMutation,
  useListSuppliersQuery,
  useSyncSuppliersFromKeepinCrmMutation,
  useUpdateSupplierBreviFieldsMutation,
  useUpdateSupplierMutation,
} from './api/slices/suppliers.api';
