import type { DealFormLine, DealFormValues } from './deal-form';
import type { DealCurrencyTotal } from '../entities/deal';

/** A typed number: a comma works as the decimal point; NaN when it is not a number. */
export function parseDealNumber(text: string): number {
  const value = text.trim().replace(/\s/g, '').replace(',', '.');
  return value === '' ? Number.NaN : Number(value);
}

export const kopecks = (value: number) => Math.round(value * 100) / 100;

/** A line's sum as BreviERP counts it: quantity × price rounded to kopecks; 0 while not a number. */
export function dealLineSum(line: DealFormLine): number {
  const quantity = parseDealNumber(line.quantity);
  const price = kopecks(parseDealNumber(line.price));
  return Number.isFinite(quantity) && Number.isFinite(price) ? kopecks(quantity * price) : 0;
}

/** The deal's sum: of its lines when it has any, else the typed one (DEAL-002 D3). */
export function dealFormTotal(values: DealFormValues): number {
  if (values.lines.length > 0)
    return kopecks(values.lines.reduce((sum, line) => sum + dealLineSum(line), 0));
  const typed = parseDealNumber(values.total);
  return Number.isFinite(typed) ? kopecks(typed) : 0;
}

/** The typed retro bonus in kopecks; 0 while empty, NaN when it is not a number (DEAL-003 D1). */
export function dealFormRetroBonus(values: DealFormValues): number {
  const typed = values.retroBonus.trim() === '' ? 0 : parseDealNumber(values.retroBonus);
  return Number.isFinite(typed) ? kopecks(typed) : Number.NaN;
}

/** The sum the manager's salary is counted from: the deal's sum without the retro bonus. */
export function dealFormSalaryBase(values: DealFormValues): number {
  const bonus = dealFormRetroBonus(values);
  return kopecks(dealFormTotal(values) - (Number.isFinite(bonus) ? bonus : 0));
}

/** «Фінанси» of a client card: the deals in one currency against the money received from the client. */
export interface DealBalance {
  count: number;
  amount: number;
  paid: number;
  /** Sum of the deals minus the payments; below 0 the client paid more than the deals. */
  debt: number;
}

/** The balance in `currency` (UAH by default); deals in another currency are left out. */
export function dealBalance(
  totals: readonly DealCurrencyTotal[],
  paid: number,
  currency = 'UAH',
): DealBalance {
  const deals = totals.find((total) => total.currency === currency);
  const amount = kopecks(deals?.amount ?? 0);
  return {
    count: deals?.count ?? 0,
    amount,
    paid: kopecks(paid),
    debt: kopecks(amount - paid),
  };
}
