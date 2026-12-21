import type { CustomerSummary } from './customer-summary';
import type { ExternalIdentity } from './external-identity';
import type { CustomerContact } from '../contacts/customer-contact';

export interface CustomerDetail extends CustomerSummary {
  readonly canEdit: boolean;
  readonly canMerge: boolean;
  readonly contacts: readonly CustomerContact[];
  readonly externalIdentities: readonly ExternalIdentity[];
  /** When the client was created: in Brevi, or in KeepinCRM for a client from there. */
  readonly createdAt: string;
  /** The staff account of «Відповідальний менеджер»; null for none or an unmatched KeepinCRM name (п.29). */
  readonly responsibleUserId: number | null;
}

/** A staff member who may be «Відповідальний менеджер» of a client (п.29). */
export interface CustomerResponsibleOption {
  readonly id: number;
  readonly name: string;
}
