import type { CustomerOpeningBalance } from './receivables-policy';

/**
 * «Взаєморозрахунки» of a client counted by the server (REC-001): deals in UAH without failed ones
 * and payments from the start date, plus the opening balance. Kopecks; remainder > 0 = the client owes.
 */
export interface CustomerSettlement {
  startDate: string | null;
  openingBalance: CustomerOpeningBalance;
  dealCount: number;
  dealsMinor: number;
  paidMinor: number;
  remainderMinor: number;
  /** Deals opened before the start date: shown, never counted. */
  leftOutDealCount: number;
  leftOutDealsMinor: number;
}
