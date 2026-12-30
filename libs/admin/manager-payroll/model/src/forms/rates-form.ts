import { isAmount, readNumber, writeNumber } from './form-number';

import type { PayrollMonth } from '../entities/payroll-month';
import type { PayrollRates } from '../entities/payroll-settings';

/** «Ставки» as typed. */
export interface RatesForm {
  /** `yyyy-mm`. */
  fromMonth: string;
  commissionPercent: string;
  fixedAmount: string;
}

export type RatesFormErrors = Partial<Record<keyof RatesForm, string>>;

const maxFixedAmount = 1_000_000;

/** Starts from the rates of the opened month, to apply from it. */
export const ratesFormOf = (month: PayrollMonth): RatesForm => ({
  fromMonth: month.month,
  commissionPercent: writeNumber(month.commissionPercent),
  fixedAmount: writeNumber(month.fixedAmount),
});

/** The checks of the server (R-04), or null. */
export function validateRatesForm(form: RatesForm): RatesFormErrors | null {
  const errors: RatesFormErrors = {};
  if (!/^\d{4}-\d{2}$/.test(form.fromMonth)) errors.fromMonth = 'Оберіть місяць.';
  if (!isAmount(readNumber(form.commissionPercent), 0, 100))
    errors.commissionPercent = 'Від 0 до 100, до двох знаків після коми.';
  if (!isAmount(readNumber(form.fixedAmount), 0, maxFixedAmount))
    errors.fixedAmount = 'Від 0 до 1 000 000 грн.';
  return Object.keys(errors).length > 0 ? errors : null;
}

export const ratesInputOf = (form: RatesForm): PayrollRates => ({
  fromMonth: form.fromMonth,
  commissionPercent: readNumber(form.commissionPercent),
  fixedAmount: readNumber(form.fixedAmount),
});
