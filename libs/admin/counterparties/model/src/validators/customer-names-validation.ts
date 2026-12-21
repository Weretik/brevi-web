import { cleanLegalEntityDraft } from '../mappers/names/legal-entity-drafts';

import type { LegalEntityDraft } from '../forms/legal-entity-draft';

/** Limits shared with BreviERP `LegalEntityDetails` and `CustomerAlias`. */
export const customerNameLimits = {
  legalEntityName: 500,
  address: 500,
  alias: 300,
  /** Entities and other names of one card, each. */
  perCard: 30,
} as const;

export function legalEntityErrors(draft: LegalEntityDraft): Record<string, string> {
  const { name, taxCode, iban, address } = cleanLegalEntityDraft(draft);
  const errors: Record<string, string> = {};
  if (!name) errors['name'] = 'Вкажіть назву юрособи.';
  if (name.length > customerNameLimits.legalEntityName) errors['name'] = 'До 500 символів.';
  if (taxCode && !/^(\d{8}|\d{10}|\d{12})$/.test(taxCode))
    errors['taxCode'] = 'ЄДРПОУ — 8 цифр, ІПН — 10, код платника ПДВ — 12.';
  if (iban && !/^UA\d{27}$/.test(iban)) errors['iban'] = 'IBAN — UA і 27 цифр.';
  if (address.length > customerNameLimits.address) errors['address'] = 'До 500 символів.';
  return errors;
}

export function customerAliasError(name: string): string | null {
  if (!name.trim()) return 'Вкажіть назву.';
  return name.trim().length > customerNameLimits.alias ? 'До 300 символів.' : null;
}
