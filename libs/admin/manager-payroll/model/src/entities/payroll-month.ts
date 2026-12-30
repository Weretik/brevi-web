/** The expense a payout writes to «Бухгалтерія»: on its way, written, or voided there. */
export type PayoutExpenseState = 'Pending' | 'Recorded' | 'Voided';

export interface SalaryPayout {
  id: string;
  /** `yyyy-mm-dd`. */
  paidOn: string;
  paidAt: string;
  paidBy: string;
  amount: number;
  expense: PayoutExpenseState;
}

/** One deal a salary is counted from (MPAY-001 R-02). */
export interface SalaryDeal {
  dealId: string;
  title: string;
  customerName: string | null;
  openedOn: string;
  prepaidOn: string;
  total: number;
  retroBonus: number;
  /** The total without the retro bonus. */
  base: number;
  accrual: number;
}

export interface ManagerSalary {
  userId: number;
  name: string;
  workDays: number;
  workedDays: number;
  commissionPercent: number;
  fixedAmount: number;
  salesTotal: number;
  retroBonusTotal: number;
  base: number;
  commission: number;
  fixedPart: number;
  accrued: number;
  /** Null until paid; a paid salary is frozen with its deals. */
  payout: SalaryPayout | null;
  deals: SalaryDeal[];
}

export type LeftOutReason =
  'NoPrepayment' | 'Failed' | 'Currency' | 'NoManager' | 'AlreadyPaid' | 'AfterPayout';

/** A deal of the month that is in nobody's salary, with the reason (R-08). */
export interface LeftOutDeal {
  dealId: string;
  title: string;
  customerName: string | null;
  managerName: string | null;
  openedOn: string;
  prepaidOn: string | null;
  base: number;
  reason: LeftOutReason;
}

/** «Зарплата менеджерів» of one month (MPAY-001). */
export interface PayrollMonth {
  /** `yyyy-mm`. */
  month: string;
  workDays: number;
  commissionPercent: number;
  fixedAmount: number;
  accrued: number;
  paid: number;
  toPay: number;
  managers: ManagerSalary[];
  leftOut: LeftOutDeal[];
}
