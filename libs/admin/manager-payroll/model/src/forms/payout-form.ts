import { formatSalaryDay } from '../entities/payroll-format';

import type { ManagerSalary } from '../entities/payroll-month';
import type { PayoutInput, PayoutOptions } from '../entities/payroll-settings';

export interface PayoutForm {
  paidOn: string;
  accountId: string;
  categoryId: string;
}

export type PayoutFormErrors = Partial<Record<keyof PayoutForm, string>>;

const only = (items: readonly { id: string }[]) => (items.length === 1 ? items[0].id : '');

/** Paid today; the account and the category are chosen already when there is only one. */
export const payoutFormOf = (options: PayoutOptions | null, today: string): PayoutForm => ({
  paidOn: today,
  accountId: only(options?.accounts ?? []),
  categoryId: only(options?.categories ?? []),
});

/** The first day the chosen account may pay on. */
export function earliestPayday(options: PayoutOptions, accountId: string): string {
  const opened = options.accounts.find(({ id }) => id === accountId)?.openingDate ?? '';
  return opened > options.earliestDate ? opened : options.earliestDate;
}

/** The checks of the server (R-06), or null. */
export function validatePayoutForm(
  form: PayoutForm,
  options: PayoutOptions,
  today: string,
): PayoutFormErrors | null {
  const errors: PayoutFormErrors = {};
  const earliest = earliestPayday(options, form.accountId);
  if (!form.paidOn) errors.paidOn = 'Вкажіть дату виплати.';
  else if (form.paidOn > today) errors.paidOn = 'Дата виплати не може бути в майбутньому.';
  else if (form.paidOn < earliest) errors.paidOn = `Не раніше ${formatSalaryDay(earliest)}.`;
  if (!form.accountId) errors.accountId = 'Оберіть рахунок.';
  if (!form.categoryId) errors.categoryId = 'Оберіть категорію.';
  return Object.keys(errors).length > 0 ? errors : null;
}

export const payoutInputOf = (form: PayoutForm, salary: ManagerSalary): PayoutInput => ({
  userId: salary.userId,
  ...form,
  expectedAmount: salary.accrued,
});
