import type { ProductionWork } from '../../entities/work/production-work';

export interface WorkMonthTotal {
  /** «2026-10». */
  month: string;
  /** «жовтень». */
  label: string;
  /** Pieces of the live records of the month. */
  quantity: number;
  /** Quantity times the rate recorded with each work, UAH. */
  pay: number;
}

const monthName = new Intl.DateTimeFormat('uk-UA', { month: 'long', timeZone: 'UTC' });
const amount = new Intl.NumberFormat('uk-UA', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const cents = (value: number) => Math.round(value * 100) / 100;

/** The salary of one record: pieces times the rate of the item at the time; a cancelled record pays nothing. */
export const workPay = (row: Pick<ProductionWork, 'quantity' | 'rate' | 'isVoided'>) =>
  row.isVoided ? 0 : cents(row.quantity * row.rate);

/** Live records of an item grouped by the month of the work day, oldest month first. */
export function workMonthTotals(rows: readonly ProductionWork[]): WorkMonthTotal[] {
  const byMonth = new Map<string, WorkMonthTotal>();
  for (const row of rows) {
    if (row.isVoided) continue;
    const month = row.workDate.slice(0, 7);
    const [year, number] = month.split('-').map(Number);
    const total = byMonth.get(month) ?? {
      month,
      label: monthName.format(new Date(Date.UTC(year, number - 1, 1))),
      quantity: 0,
      pay: 0,
    };
    total.quantity += row.quantity;
    total.pay = cents(total.pay + workPay(row));
    byMonth.set(month, total);
  }
  return [...byMonth.values()].sort((a, b) => a.month.localeCompare(b.month));
}

/** «жовтень 261,62 · листопад 392,43» with the salary, «жовтень 40 шт. · …» without it. */
export const workMonthTotalsText = (totals: readonly WorkMonthTotal[], withPay: boolean) =>
  totals
    .map((x) => `${x.label} ${withPay ? amount.format(x.pay) : `${x.quantity} шт.`}`)
    .join(' · ');
