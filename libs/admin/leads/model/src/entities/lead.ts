import type { LeadClient } from './lead-client';

export type LeadStage = 'New' | 'InWork' | 'Talking' | 'Offer' | 'Client' | 'Closed';
export type LeadOutcome = 'Retry' | 'Callback' | 'Talking' | 'Offer' | 'Client' | 'Closed';
export type LeadScope = 'All' | 'Mine' | 'Free';
/** Where the lead came from: the Google Sheet, KeepinCRM or «Додати ліда». */
export type LeadSource = 'Sheet' | 'KeepinCrm' | 'Manual';

export interface LeadPerson {
  readonly userId: number;
  readonly name: string;
}

/** A row of «Ліди» and of «Мій день». */
export interface LeadSummary {
  readonly id: number;
  /** № of the sheet row; null for a lead from KeepinCRM or added by hand. */
  readonly sourceId: number | null;
  readonly source: LeadSource;
  readonly company: string;
  readonly category: string | null;
  readonly region: string | null;
  readonly industry: string | null;
  readonly callReason: string | null;
  readonly stage: LeadStage;
  readonly owner: LeadPerson | null;
  readonly lastResultName: string | null;
  readonly lastOutcome: LeadOutcome | null;
  readonly lastComment: string | null;
  readonly lastCallAt: string | null;
  readonly nextContactAt: string | null;
  readonly isOverdue: boolean;
  readonly callCount: number;
  readonly addedOn: string | null;
  readonly inSheet: boolean;
  readonly contacts: string | null;
  readonly email: string | null;
  readonly whomToCall: string | null;
  /** Turned into a client card (LEAD-003); the stage `Client` without it is only an old call result. */
  readonly isConverted: boolean;
  readonly version: number;
}

export interface LeadPage {
  readonly items: readonly LeadSummary[];
  readonly total: number;
  readonly mine: number;
  readonly free: number;
  readonly all: number;
}

export interface LeadCall {
  readonly id: number;
  readonly by: LeadPerson;
  readonly at: string;
  readonly resultName: string;
  readonly outcome: LeadOutcome;
  readonly comment: string | null;
  readonly nextContactAt: string | null;
}

export interface LeadDetail extends LeadSummary {
  readonly categoryDescription: string | null;
  readonly scale: string | null;
  readonly signal: string | null;
  readonly signalDate: string | null;
  readonly factOrPlan: string | null;
  readonly signalUrl: string | null;
  readonly volumeReason: string | null;
  readonly offer: string | null;
  readonly website: string | null;
  readonly tenderCheck: string | null;
  readonly reliability: string | null;
  readonly sheetNotes: string | null;
  /** The comment written in «Додати ліда». */
  readonly note: string | null;
  readonly takenAt: string | null;
  readonly openTaskId: number | null;
  /** The client card this lead became. */
  readonly client: LeadClient | null;
  readonly calls: readonly LeadCall[];
}

export interface LeadListQuery {
  readonly search: string;
  readonly scope: LeadScope;
  readonly source: LeadSource | null;
  readonly category: string | null;
  readonly page: number;
  readonly pageSize: number;
}

/** The signed-in person on «Ліди»: edit = take, call and add; Admin gives any lead to any manager. */
export interface LeadViewer {
  readonly userId: number | null;
  readonly isAdmin: boolean;
  readonly canEdit: boolean;
}

/** The signed-in person on «Адміністрування › Ліди». */
export interface LeadStatsViewer {
  readonly canEdit: boolean;
  readonly canSync: boolean;
}
