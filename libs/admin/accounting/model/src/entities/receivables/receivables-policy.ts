/**
 * «Дата початку обліку боргів» (REC-001): deals and payments before it leave the client debt.
 * Null while the director has not set it; then everything counts. Version 0 while never set.
 */
export interface ReceivablesPolicy {
  startDate: string | null;
  version: number;
  changedBy: string | null;
  changedAt: string | null;
}

/** `PUT /api/accounting/receivables/policy`: null clears the date. */
export interface ReceivablesStartDateBody {
  startDate: string | null;
  version: number;
}

/** «Початковий борг» of one client: what the client owed on the start date (minus = we owe). */
export interface CustomerOpeningBalance {
  customerId: string;
  amountMinor: number;
  comment: string | null;
  enteredBy: string | null;
  enteredAt: string | null;
  /** 0 while none was entered. */
  version: number;
}

/** `PUT .../customers/{id}/opening-balance`: 0 removes the balance. */
export interface CustomerOpeningBalanceBody {
  amountMinor: number;
  comment: string | null;
  version: number;
}
