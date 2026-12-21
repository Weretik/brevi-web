import type { LegalEntity, LegalEntityRef } from '../../entities/names/legal-entity';

/**
 * «Юрособа» of a form: an id, null for «Не вказано», undefined while nobody has chosen. Only then the
 * single entity of the client is taken; with several the person chooses (CP-004 R-06).
 */
export type LegalEntityChoice = string | null | undefined;

/** The entity to show and to send for a choice. */
export function resolveLegalEntity(
  choice: LegalEntityChoice,
  entities: readonly LegalEntity[],
): string | null {
  if (choice !== undefined) return choice;
  return entities.length === 1 ? entities[0].id : null;
}

/** «Папір-Мал ТОВ · 12345678». */
export function legalEntityLabel(entity: LegalEntityRef): string {
  return entity.taxCode ? `${entity.name} · ${entity.taxCode}` : entity.name;
}

/** The entities of the card, plus the saved one when it is no longer on the card. */
export function legalEntityOptions(
  entities: readonly LegalEntity[],
  saved: LegalEntityRef | null,
): readonly LegalEntityRef[] {
  return saved && !entities.some((entity) => entity.id === saved.id)
    ? [...entities, saved]
    : entities;
}
