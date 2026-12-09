import type { ContactDraft } from '@admin/counterparties/model';

export interface SaveContactIntent {
  customerId: string;
  contactId?: string;
  revision: number;
  draft: ContactDraft;
  requestId: string;
}
