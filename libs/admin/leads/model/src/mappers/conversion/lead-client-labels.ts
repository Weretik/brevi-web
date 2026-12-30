import type { LeadSummary } from '../../entities/lead';
import type { LeadClientReason } from '../../entities/lead-client';

const reasonLabels: Readonly<Record<LeadClientReason, string>> = {
  Lead: 'уже прийняла цього ліда',
  KeepinCrm: 'той самий клієнт KeepinCRM',
  TaxCode: 'ЄДРПОУ / ІПН',
  Phone: 'телефон',
  Email: 'e-mail',
  Name: 'назва',
};

/** «Збігається: телефон, назва». */
export const leadClientReasons = (reasons: readonly LeadClientReason[]) =>
  `Збігається: ${reasons.map((reason) => reasonLabels[reason]).join(', ')}`;

/** A lead closed by an old «Перенесено в CRM» has no client card yet (LEAD-003 D-2); null for any other lead. */
export function leadWithoutCardNote(
  lead: Pick<LeadSummary, 'stage' | 'isConverted' | 'lastResultName'>,
): string | null {
  if (lead.stage !== 'Client' || lead.isConverted) return null;
  return lead.lastResultName
    ? `Лід закрито з результатом «${lead.lastResultName}», але картки клієнта немає.`
    : 'Лід закрито, але картки клієнта немає.';
}

export const customerCardHref = (customerId: string) =>
  `/crm/counterparties/clients/${encodeURIComponent(customerId)}`;
