import type { CustomerDraft } from '@admin/counterparties/model';
import type { operations } from '@admin/shared/contracts';

type Input =
  operations['createCounterpartyCustomer']['requestBody']['content']['application/json']['input'];
export function customerBody(draft: CustomerDraft): Input {
  return {
    kind: draft.kind,
    displayName: draft.displayName.trim(),
    legalName: draft.legalName.trim() || null,
    taxIdentity: draft.taxIdentity.trim() || null,
    externalIdentities: draft.externalIdentities.map((identity) => ({ ...identity })),
    profile: {
      activityType: draft.activityType.trim() || null,
      employeeCount: draft.employeeCount.trim().replace(/\s+/g, ' ') || null,
    },
    responsible: { userId: draft.responsibleUserId },
  };
}
