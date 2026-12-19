import type { CustomerDetail } from '@admin/counterparties/model';

/** «Нова КП» from a client card: who the КП is for, read once by the КП editor. */
export function newQuoteState(customer: CustomerDetail) {
  return {
    prefill: {
      internalName: customer.displayName,
      companyName: customer.legalName ?? customer.displayName,
      recipientName: customer.contactName ?? '',
      customerPublicId: customer.publicId,
    },
  };
}

/** «Нове завдання в цех»: the creation page with the КП of this client found (правка 19.12 п.55). */
export function newProductionOrderPath(customerName: string): string {
  return `/production/orders/new?${new URLSearchParams({ client: customerName }).toString()}`;
}
