/** One sale of «Продажі за місяць» (DEAL-004): a deal with a prepayment opened in the month. */
export interface MonthSale {
  dealId: string;
  title: string;
  /** Kyiv day of opening, `yyyy-mm-dd`. */
  openedOn: string;
  customerId: string | null;
  customerName: string | null;
  /** The responsible employee; null when the deal has none. */
  managerId: number | null;
  managerName: string | null;
  stageName: string | null;
  /** The sum of the deal without the retro bonus, UAH. */
  amount: number;
}

export interface SalesManager {
  /** Null for the deals without a responsible employee. */
  userId: number | null;
  name: string;
  total: number;
  count: number;
}

export interface SalesMonthPart {
  userId: number | null;
  total: number;
  count: number;
}

/** One month of the year for the chart. */
export interface SalesMonth {
  /** `yyyy-mm`. */
  month: string;
  total: number;
  count: number;
  parts: SalesMonthPart[];
}

export interface MonthSales {
  month: string;
  total: number;
  count: number;
  /** Deals of the month left out only because no prepayment is marked. */
  withoutPrepayment: number;
  managers: SalesManager[];
  /** The twelve months of the year of `month`. */
  months: SalesMonth[];
  sales: MonthSale[];
}
