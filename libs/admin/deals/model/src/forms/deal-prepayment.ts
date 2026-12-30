import type { DealFormValues } from './deal-form';

/** The dates of the saved deal, days as `yyyy-mm-dd` and empty when there is none. */
export interface SavedDealDates {
  openedAt: string | null;
  openedOn: string;
  closedAt: string | null;
  closedOn: string;
  prepaidOn: string;
}

/**
 * «Дата передоплати» (DEAL-004 R-02). Marked for the first time, it becomes the opening date too,
 * because the opening date decides the month of the sale; while the person is still typing the day,
 * «Відкрита» follows it. A date set by hand and a prepayment saved before stay as they are.
 */
export function markPrepaid(values: DealFormValues, prepaidOn: string): DealFormValues {
  const { saved } = values;
  const follows = values.prepaidOn === '' || values.openedOn === values.prepaidOn;
  if (saved.prepaidOn !== '' || !follows) return { ...values, prepaidOn };
  return { ...values, prepaidOn, openedOn: prepaidOn || saved.openedOn };
}

const monthName = new Intl.DateTimeFormat('uk-UA', {
  timeZone: 'UTC',
  month: 'long',
  year: 'numeric',
});

/** Tells the month the sale is counted in when it is not the month of the prepayment. */
export function prepaymentMonthHint({
  prepaidOn,
  openedOn,
}: Pick<DealFormValues, 'prepaidOn' | 'openedOn'>): string | null {
  if (!prepaidOn || !openedOn || prepaidOn.slice(0, 7) === openedOn.slice(0, 7)) return null;
  const month = monthName.format(new Date(`${openedOn.slice(0, 7)}-01T00:00:00Z`));
  return `Продаж рахується за датою «Відкрита»: ${month}`;
}
