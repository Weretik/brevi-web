import type { LetterCard, LetterSummary } from './letter';

/** A client or a lead a letter can be attached to. */
export interface LetterCardOption {
  readonly card: LetterCard;
  readonly name: string;
}

/** A letter without a card, with the cards that fit when there are several. */
export interface UnsortedLetter {
  readonly letter: LetterSummary;
  readonly cards: readonly LetterCardOption[];
}

export interface UnsortedLettersPage {
  readonly items: readonly UnsortedLetter[];
  readonly page: number;
  readonly pageSize: number;
  readonly total: number;
}

export interface UnsortedLettersQuery {
  readonly hidden: boolean;
  readonly search: string;
  readonly page: number;
  readonly pageSize: number;
}

/** «Клієнт» or «Лід»: where the person looks for a card. */
export type CardKind = 'customer' | 'lead';

export const cardKindLabels: Readonly<Record<CardKind, string>> = {
  customer: 'Клієнт',
  lead: 'Лід',
};

export const cardKindOf = (card: LetterCard): CardKind =>
  'customerId' in card ? 'customer' : 'lead';

export const cardKey = (card: LetterCard): string =>
  'customerId' in card ? `customer:${card.customerId}` : `lead:${card.leadId}`;

/** Why a letter waits for a person. */
export function unsortedReason({ cards }: UnsortedLetter): string {
  return cards.length === 0
    ? 'Адреси немає в жодній картці'
    : `Підходить кілька карток: ${cards.map((x) => x.name).join(', ')}`;
}
