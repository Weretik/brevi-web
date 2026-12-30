import { toLetterDirection } from '@admin/correspondence/model';

import type {
  CardLettersPage,
  LetterCardOption,
  LetterDetail,
  LetterSummary,
  MyMailbox,
  UnsortedLettersPage,
} from '@admin/correspondence/model';
import type { components } from '@admin/shared/contracts';

type Schemas = components['schemas'];

const mapSummary = (value: Schemas['LetterRowDto']): LetterSummary => ({
  ...value,
  direction: toLetterDirection(value.direction),
});

export const mapCardLetters = (value: Schemas['CardLettersDto']): CardLettersPage => ({
  ...value,
  items: value.items.map(mapSummary),
});

export const mapLetter = (value: Schemas['LetterDto']): LetterDetail => ({
  ...value,
  direction: toLetterDirection(value.direction),
  files: value.files.map(({ partId, fileName, size, inline }) => ({
    partId,
    fileName,
    size,
    inline,
  })),
});

/** A card without either id cannot be chosen, so it is left out. */
const mapCard = (value: Schemas['CandidateCardDto']): LetterCardOption[] => {
  if (value.customerId) return [{ card: { customerId: value.customerId }, name: value.name }];
  return value.leadId ? [{ card: { leadId: value.leadId }, name: value.name }] : [];
};

export const mapUnsortedLetters = (value: Schemas['UnsortedLettersDto']): UnsortedLettersPage => ({
  ...value,
  items: value.items.map((item) => ({
    letter: mapSummary(item.letter),
    cards: item.cards.flatMap(mapCard),
  })),
});

export const mapMailbox = (value: Schemas['MyMailboxDto']): MyMailbox => ({ ...value });

export const mapConsentUrl = (value: Schemas['StartMailboxConnectResponse']): string =>
  value.consentUrl;
