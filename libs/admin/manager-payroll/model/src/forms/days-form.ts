import { readNumber, writeNumber } from './form-number';

import type { PayrollMonth } from '../entities/payroll-month';
import type { PayrollDaysInput } from '../entities/payroll-settings';

/** «Робочі дні» as typed; an empty field of a manager means the whole month. */
export interface DaysForm {
  workDays: string;
  worked: Record<number, string>;
}

export interface DaysFormErrors {
  workDays?: string;
  worked: Record<number, string>;
}

export function daysFormOf(month: PayrollMonth): DaysForm {
  return {
    workDays: writeNumber(month.workDays),
    worked: Object.fromEntries(
      month.managers.map(({ userId, workDays, workedDays }) => [
        userId,
        workedDays === workDays ? '' : writeNumber(workedDays),
      ]),
    ),
  };
}

const wholeBetween = (text: string, from: number, to: number) => {
  const value = readNumber(text);
  return Number.isInteger(value) && value >= from && value <= to;
};

/** The checks of the server (R-03); a paid manager is frozen and not checked. */
export function validateDaysForm(form: DaysForm, month: PayrollMonth): DaysFormErrors | null {
  const errors: DaysFormErrors = { worked: {} };
  if (!wholeBetween(form.workDays, 1, 31)) errors.workDays = 'Від 1 до 31 дня.';
  const most = errors.workDays ? 31 : readNumber(form.workDays);
  for (const { userId, payout } of month.managers) {
    const text = form.worked[userId]?.trim() ?? '';
    if (!payout && text && !wholeBetween(text, 0, most))
      errors.worked[userId] = `Від 0 до ${most} днів.`;
  }
  return errors.workDays || Object.keys(errors.worked).length > 0 ? errors : null;
}

export function daysInputOf(form: DaysForm, month: PayrollMonth): PayrollDaysInput {
  return {
    workDays: readNumber(form.workDays),
    managers: month.managers
      .filter(({ payout }) => !payout)
      .map(({ userId }) => {
        const text = form.worked[userId]?.trim() ?? '';
        return { userId, workedDays: text ? readNumber(text) : null };
      }),
  };
}
