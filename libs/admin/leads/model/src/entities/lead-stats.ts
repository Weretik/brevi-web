import type { LeadOutcome, LeadPerson } from './lead';

export interface LeadCallResult {
  readonly id: number;
  readonly name: string;
  readonly outcome: LeadOutcome;
  readonly retryDays: number | null;
  readonly isActive: boolean;
  readonly position: number;
}

export interface LeadCategory {
  readonly code: string;
  readonly description: string | null;
  readonly leads: number;
}

export interface LeadSyncResult {
  readonly rows: number;
  readonly added: number;
  readonly updated: number;
  readonly gone: number;
  readonly skipped: number;
  /** Rows left out because their company is already on an earlier row (rows match by company name). */
  readonly duplicates: number;
  readonly warning: string | null;
  /** The KeepinCRM import that runs after the sheet; null when it is not set up. */
  readonly keepin: LeadKeepinSync | null;
}

/** Leads read from KeepinCRM: new ones, ones linked to a sheet lead by company, refreshed and left out. */
export interface LeadKeepinSync {
  readonly received: number;
  readonly added: number;
  readonly linked: number;
  readonly updated: number;
  readonly skipped: number;
  readonly warning: string | null;
  readonly error: string | null;
}

export interface LeadSyncState {
  readonly lastRunAt: string | null;
  readonly lastSuccessAt: string | null;
  readonly rows: number;
  readonly error: string | null;
  /** What the last successful run left out, such as a company written twice. */
  readonly warning: string | null;
}

export interface LeadManagerStats {
  readonly manager: LeadPerson;
  readonly inWork: number;
  readonly calls: number;
  readonly reachedPercent: number | null;
  readonly offers: number;
  readonly clients: number;
  readonly overdue: number;
}

export interface LeadCount {
  readonly name: string;
  readonly count: number;
}

export interface LeadIndustryStats {
  readonly industry: string;
  readonly categories: readonly LeadCount[];
  readonly total: number;
}

export interface LeadStats {
  readonly from: string;
  readonly to: string;
  readonly total: number;
  readonly free: number;
  readonly inWork: number;
  readonly offer: number;
  readonly clients: number;
  readonly closed: number;
  readonly overdue: number;
  readonly callsInPeriod: number;
  readonly addedInPeriod: number;
  readonly managers: readonly LeadManagerStats[];
  readonly results: readonly LeadCount[];
  readonly industries: readonly LeadIndustryStats[];
  readonly categories: readonly string[];
  readonly sync: LeadSyncState | null;
  readonly keepinSync: LeadSyncState | null;
}
