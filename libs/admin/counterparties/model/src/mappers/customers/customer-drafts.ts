import type { CustomerContact } from '../../entities/contacts/customer-contact';
import type { CustomerDetail } from '../../entities/parties/customer-detail';
import type { ContactDraft } from '../../forms/contact-draft';
import type { CustomerDraft } from '../../forms/customer-draft';

export function customerDraft(customer?: CustomerDetail): CustomerDraft {
  return {
    kind: customer?.kind ?? 'organization',
    displayName: customer?.displayName ?? '',
    legalName: customer?.legalName ?? '',
    taxIdentity: customer?.taxIdentity ?? '',
    active: customer?.active ?? true,
    activityType: customer?.activityType ?? '',
    employeeCount: customer?.employeeCount ?? '',
    responsibleUserId: customer?.responsibleUserId ?? null,
    externalIdentities: customer?.externalIdentities ?? [],
  };
}
export function contactDraft(contact?: CustomerContact): ContactDraft {
  return {
    name: contact?.name ?? '',
    position: contact?.position ?? '',
    active: contact?.active ?? true,
    isPrimary: contact?.isPrimary ?? false,
    channels: contact?.channels ?? [],
  };
}
