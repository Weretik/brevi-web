import type { CustomerDraft } from '@admin/counterparties/model';

export interface CreateCustomerIntent {
  draft: CustomerDraft;
  requestId: string;
}
