import { describe, expect, it } from 'vitest';

import {
  emptyLettersReason,
  formatLetterMoment,
  letterSubject,
  peopleLabel,
  toLetterDirection,
} from './letter-format';
import { cardKey, unsortedReason } from './unsorted-letter';

import type { CardLettersPage, LetterSummary } from './letter';

const page: CardLettersPage = {
  items: [],
  page: 1,
  pageSize: 20,
  total: 0,
  hasAddresses: true,
  connected: true,
};

describe('letter format', () => {
  it('shows the Kyiv day and time, a missing subject and people', () => {
    expect(formatLetterMoment('2026-12-13T12:30:00Z')).toBe('13.12.2026, 14:30');
    expect(letterSubject('')).toBe('Без теми');
    expect(
      peopleLabel([
        { address: 'a@firma.ua', name: 'Марія' },
        { address: 'b@firma.ua', name: null },
        { address: 'c@firma.ua', name: 'C@firma.ua' },
      ]),
    ).toBe('Марія <a@firma.ua>, b@firma.ua, c@firma.ua');
  });

  it('reads an unknown direction as incoming', () => {
    expect(toLetterDirection('outgoing')).toBe('outgoing');
    expect(toLetterDirection('x')).toBe('incoming');
  });

  it('explains an empty card', () => {
    expect(emptyLettersReason({ ...page, connected: false }, 'all')).toContain('не підключено');
    expect(emptyLettersReason({ ...page, hasAddresses: false }, 'all')).toContain('немає e-mail');
    expect(emptyLettersReason(page, 'incoming')).toBe('Таких листів немає.');
    expect(emptyLettersReason(page, 'all')).toBe('Листів з адресами цієї картки немає.');
  });

  it('says why a letter waits for a person', () => {
    const letter = {} as LetterSummary;
    expect(unsortedReason({ letter, cards: [] })).toBe('Адреси немає в жодній картці');
    expect(
      unsortedReason({
        letter,
        cards: [
          { card: { customerId: 'c1' }, name: 'Альфа' },
          { card: { leadId: 7 }, name: 'Бета' },
        ],
      }),
    ).toBe('Підходить кілька карток: Альфа, Бета');
    expect(cardKey({ customerId: 'c1' })).toBe('customer:c1');
    expect(cardKey({ leadId: 7 })).toBe('lead:7');
  });
});
