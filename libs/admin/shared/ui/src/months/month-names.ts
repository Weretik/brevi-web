const long = new Intl.DateTimeFormat('uk-UA', { timeZone: 'UTC', month: 'long' });
const short = new Intl.DateTimeFormat('uk-UA', { timeZone: 'UTC', month: 'short' });

const firstDay = (month: string) => new Date(`${month}-01T00:00:00Z`);

/** «Грудень 2026» for `2026-12`. */
export function monthTitle(month: string): string {
  const name = long.format(firstDay(month));
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} ${month.slice(0, 4)}`;
}

/** «груд» for `2026-12`, for a chart axis. */
export function monthShort(month: string): string {
  return short.format(firstDay(month)).replace('.', '');
}

/** The month `step` months away: `shiftMonth('2026-12', 1)` is `2027-01`. */
export function shiftMonth(month: string, step: number): string {
  const date = firstDay(month);
  date.setUTCMonth(date.getUTCMonth() + step);
  return date.toISOString().slice(0, 7);
}
