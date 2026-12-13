/** «incoming» or «outgoing» (BreviERP TEL-001 R-01). */
export type CallDirection = 'incoming' | 'outgoing';

/** Binotel's result of a call, grouped (R-01); an unknown one is «other». */
export type CallOutcome = 'answered' | 'noAnswer' | 'busy' | 'failed' | 'voicemail' | 'other';

/** The filter of the client card tab «Дзвінки». */
export type CallKind = 'all' | 'incoming' | 'outgoing' | 'missed';

/** One row of the client card tab «Дзвінки». */
export interface CustomerCall {
  id: string;
  startedAt: string;
  direction: CallDirection;
  /** Incoming and not answered. */
  missed: boolean;
  outcome: CallOutcome;
  externalNumber: string;
  internalNumber: string | null;
  /** The manager of the internal number, else the name Binotel sent. */
  managerName: string | null;
  waitSeconds: number;
  talkSeconds: number;
  hasRecording: boolean;
}

export interface CustomerCallsPage {
  items: CustomerCall[];
  page: number;
  pageSize: number;
  total: number;
  /** Binotel is set up; false explains an empty list. */
  connected: boolean;
  /** The client's contacts have a phone; false explains an empty list. */
  hasPhones: boolean;
}

export interface CustomerCallsQuery {
  customerId: string;
  kind: CallKind;
  page: number;
  pageSize: number;
}
