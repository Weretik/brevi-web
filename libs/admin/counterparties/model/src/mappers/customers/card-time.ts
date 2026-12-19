const kyivDate = new Intl.DateTimeFormat('uk-UA', {
  timeZone: 'Europe/Kyiv',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

const kyivMoment = new Intl.DateTimeFormat('uk-UA', {
  timeZone: 'Europe/Kyiv',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

/** «06.05.2021» in Kyiv time. */
export function formatCardDate(value: string): string {
  return kyivDate.format(new Date(value));
}

/** «13.12.2026, 14:30» in Kyiv time. */
export function formatCardMoment(value: string): string {
  return kyivMoment.format(new Date(value));
}
