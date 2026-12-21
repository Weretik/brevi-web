import type { LegalEntity } from '../../entities/names/legal-entity';
import type { LegalEntityDraft } from '../../forms/legal-entity-draft';

/** The form of a legal entity; the first one of a card is always the primary one. */
export function legalEntityDraft(entity: LegalEntity | null, first = false): LegalEntityDraft {
  return {
    name: entity?.name ?? '',
    taxCode: entity?.taxCode ?? '',
    iban: entity?.iban ?? '',
    address: entity?.address ?? '',
    isPrimary: entity?.isPrimary ?? first,
  };
}

const compact = (value: string) => value.replace(/\s/g, '').toUpperCase();

/** The draft as it is saved: a code and an IBAN without spaces, the texts trimmed. */
export function cleanLegalEntityDraft(draft: LegalEntityDraft): LegalEntityDraft {
  return {
    name: draft.name.trim(),
    taxCode: compact(draft.taxCode),
    iban: compact(draft.iban),
    address: draft.address.trim(),
    isPrimary: draft.isPrimary,
  };
}
