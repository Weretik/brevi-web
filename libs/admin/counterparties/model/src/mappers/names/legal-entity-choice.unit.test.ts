import { describe, expect, it } from 'vitest';

import { legalEntityLabel, legalEntityOptions, resolveLegalEntity } from './legal-entity-choice';

const entity = (id: string, name: string) => ({
  id,
  name,
  taxCode: null,
  iban: null,
  address: null,
  isPrimary: false,
});
const mal = entity('a', 'Папір-Мал');
const product = entity('b', 'Папір Продакт');

describe('legal entity choice (CP-004 R-06)', () => {
  it('takes the only entity until the person chooses', () => {
    expect(resolveLegalEntity(undefined, [mal])).toBe('a');
    expect(resolveLegalEntity(null, [mal])).toBeNull();
  });

  it('never guesses between several', () => {
    expect(resolveLegalEntity(undefined, [mal, product])).toBeNull();
    expect(resolveLegalEntity('b', [mal, product])).toBe('b');
    expect(resolveLegalEntity(undefined, [])).toBeNull();
  });

  it('keeps a saved entity that left the card', () => {
    expect(legalEntityOptions([mal], { id: 'b', name: 'Папір Продакт' })).toHaveLength(2);
    expect(legalEntityOptions([mal], { id: 'a', name: 'Стара назва' })).toEqual([mal]);
  });

  it('names an entity with its code', () => {
    expect(legalEntityLabel({ ...mal, taxCode: '12345678' })).toBe('Папір-Мал · 12345678');
    expect(legalEntityLabel(mal)).toBe('Папір-Мал');
  });
});
