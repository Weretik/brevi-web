import type { CallDirection, CallKind, CallOutcome, CustomerCall } from './call';

const moment = new Intl.DateTimeFormat('uk-UA', {
  timeZone: 'Europe/Kyiv',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export const callKindLabels: Readonly<Record<CallKind, string>> = {
  all: 'Усі',
  incoming: 'Вхідні',
  outgoing: 'Вихідні',
  missed: 'Пропущені',
};

const directionLabels: Readonly<Record<CallDirection, string>> = {
  incoming: 'Вхідний',
  outgoing: 'Вихідний',
};

const outcomeLabels: Readonly<Record<CallOutcome, string>> = {
  answered: 'Розмова',
  noAnswer: 'Без відповіді',
  busy: 'Зайнято',
  failed: 'Не вдалося',
  voicemail: 'Голосова пошта',
  other: 'Інше',
};

/** The Kyiv day and time of a call: «13.12.2026, 14:30». */
export function formatCallMoment(value: string): string {
  return moment.format(new Date(value));
}

/** A length in minutes and seconds: «2:05», «0:00». */
export function formatCallSeconds(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`;
}

/** «Пропущений» for a missed call, else «Вхідний» or «Вихідний». */
export function callTypeLabel(call: Pick<CustomerCall, 'direction' | 'missed'>): string {
  return call.missed ? 'Пропущений' : directionLabels[call.direction];
}

/** The result with the talk length when there was a talk: «Розмова 2:05», «Зайнято». */
export function callResultLabel(call: Pick<CustomerCall, 'outcome' | 'talkSeconds'>): string {
  const label = outcomeLabels[call.outcome];
  return call.outcome === 'answered' && call.talkSeconds > 0
    ? `${label} ${formatCallSeconds(call.talkSeconds)}`
    : label;
}

/** A Binotel outcome from the contract; an unknown value is «other». */
export function toCallOutcome(value: string): CallOutcome {
  return value in outcomeLabels ? (value as CallOutcome) : 'other';
}

/** A direction from the contract; anything but «outgoing» is incoming. */
export function toCallDirection(value: string): CallDirection {
  return value === 'outgoing' ? 'outgoing' : 'incoming';
}
