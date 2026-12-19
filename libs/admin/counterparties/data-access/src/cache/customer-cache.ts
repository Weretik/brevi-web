export const customerListTag = { type: 'Customer' as const, id: 'LIST' };
export function customerDetailTag(id: string) {
  return { type: 'Customer' as const, id };
}
export function changedCustomerTags(id: string) {
  return [customerListTag, customerDetailTag(id)];
}

/** «Файли» of one client (CP-003); only a file change refreshes them. */
export function customerFilesTag(id: string) {
  return { type: 'CustomerFiles' as const, id };
}
