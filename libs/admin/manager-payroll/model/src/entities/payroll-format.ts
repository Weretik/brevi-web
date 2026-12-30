import type { LeftOutReason, PayoutExpenseState } from './payroll-month';

const money = new Intl.NumberFormat('uk-UA', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const percent = new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 2 });

/** «12 500,00 ₴»; every sum of the module is in UAH. */
export const formatSalaryMoney = (value: number) => `${money.format(value)} ₴`;

/** «4 %», «4,5 %». */
export const formatSalaryPercent = (value: number) => `${percent.format(value)} %`;

/** «09.12.2026» for `2026-12-09`. */
export const formatSalaryDay = (day: string) =>
  `${day.slice(8, 10)}.${day.slice(5, 7)}.${day.slice(0, 4)}`;

/** The Kyiv day of now, `yyyy-mm-dd`. */
export const kyivToday = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Kyiv' }).format(now);

export const leftOutReasons: Readonly<Record<LeftOutReason, string>> = {
  NoPrepayment: 'Немає дати передоплати',
  Failed: 'Неуспішна',
  Currency: 'Не в гривні',
  NoManager: 'Немає менеджера',
  AlreadyPaid: 'Уже оплачена в іншій виплаті',
  AfterPayout: 'Додана після виплати',
};

/** Text of the expense in «Бухгалтерія»; null when it is written, so only the rest is marked. */
export const payoutExpenseNotes: Readonly<Record<PayoutExpenseState, string | null>> = {
  Pending: 'Витрата записується в «Бухгалтерію»',
  Recorded: null,
  Voided: 'Витрату анульовано в «Бухгалтерії»',
};
