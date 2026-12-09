import type { CustomerDraft } from '@admin/counterparties/model';

export interface ReviseCustomerIntent {
  customerId: string;
  revision: number;
  draft: CustomerDraft;
  requestId: string;
}
