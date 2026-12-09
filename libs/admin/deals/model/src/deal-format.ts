import type { DealsImportResult } from './deal';

const money = new Intl.NumberFormat('uk-UA', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const quantity = new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 3 });
const day = new Intl.DateTimeFormat('uk-UA', {
  timeZone: 'Europe/Kyiv',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});
const time = new Intl.DateTimeFormat('uk-UA', {
  timeZone: 'Europe/Kyiv',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

const currencySigns: Readonly<Record<string, string>> = { UAH: '₴', USD: '$', EUR: '€' };

/** A sum in Ukrainian format with its currency: «12 500,00 ₴», «300,00 PLN». */
export function formatDealMoney(value: number, currency: string): string {
  return `${money.format(value)} ${currencySigns[currency] ?? currency}`;
}

/** A quantity without trailing zeros: «2», «1,5». */
export function formatDealQuantity(value: number): string {
  return quantity.format(value);
}

/** The Kyiv day of a moment: «09.12.2026». */
export function formatDealDate(value: string): string {
  return day.format(new Date(value));
}

/** The Kyiv day and time of a moment: «09.12.2026, 14:30». */
export function formatDealTime(value: string): string {
  return time.format(new Date(value));
}

/** The short line after «Оновити з KeepinCRM»; skipped deals are listed only when there are any. */
export function describeDealsImport(result: DealsImportResult): string {
  const counts =
    `Отримано ${result.received}: додано ${result.added}, оновлено ${result.updated}, ` +
    `без змін ${result.unchanged}, клієнта не знайдено ${result.customerNotFound}.`;
  return result.skipped.length > 0
    ? `${counts} Пропущено ${result.skipped.length}: ${result.skipped.join('; ')}`
    : counts;
}
