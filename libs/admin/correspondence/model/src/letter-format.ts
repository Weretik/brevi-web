import type { CardLettersPage, LetterDirection, LetterKind, LetterPerson } from './letter';

const moment = new Intl.DateTimeFormat('uk-UA', {
  timeZone: 'Europe/Kyiv',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export const letterKindLabels: Readonly<Record<LetterKind, string>> = {
  all: 'Усі',
  incoming: 'Отримані',
  outgoing: 'Надіслані',
};

export const directionLabels: Readonly<Record<LetterDirection, string>> = {
  incoming: 'Отримано',
  outgoing: 'Надіслано',
};

/** The Kyiv day and time of a letter: «13.12.2026, 14:30». */
export const formatLetterMoment = (value: string): string => moment.format(new Date(value));

export const letterSubject = (subject: string): string => subject || 'Без теми';

/** «Марія <a@b.ua>», or the address alone. */
export const personLabel = ({ name, address }: LetterPerson): string =>
  name && name.toLowerCase() !== address ? `${name} <${address}>` : address;

export const peopleLabel = (people: readonly LetterPerson[]): string =>
  people.map(personLabel).join(', ');

/** A direction from the contract; anything but «outgoing» is incoming. */
export const toLetterDirection = (value: string): LetterDirection =>
  value === 'outgoing' ? 'outgoing' : 'incoming';

/** Why the list of a card is empty. */
export function emptyLettersReason(page: CardLettersPage, kind: LetterKind): string {
  if (!page.connected) return 'Робочу пошту менеджерів ще не підключено, тому листів немає.';
  if (kind !== 'all') return 'Таких листів немає.';
  if (!page.hasAddresses) return 'У картці немає e-mail, тому листи не знайти.';
  return 'Листів з адресами цієї картки немає.';
}
