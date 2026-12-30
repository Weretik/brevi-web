/** The percent and the fixed part, the same for every manager, from a month on (R-04). */
export interface PayrollRates {
  fromMonth: string;
  commissionPercent: number;
  fixedAmount: number;
}

/** Days of one month; no `workedDays` means the whole month. */
export interface PayrollDaysInput {
  workDays: number;
  managers: { userId: number; workedDays: number | null }[];
}

export interface PayoutAccount {
  id: string;
  name: string;
  /** No payout from the account before this day. */
  openingDate: string;
}

export interface PayoutCategory {
  id: string;
  name: string;
  parentName: string | null;
}

/** Where a payout may be written in «Бухгалтерія». */
export interface PayoutOptions {
  earliestDate: string;
  accounts: PayoutAccount[];
  categories: PayoutCategory[];
}

export interface PayoutInput {
  userId: number;
  accountId: string;
  categoryId: string;
  paidOn: string;
  /** The sum the person saw; the server refuses when it has changed (R-06). */
  expectedAmount: number;
}
