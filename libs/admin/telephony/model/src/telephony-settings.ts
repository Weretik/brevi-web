/** What is set up for Binotel and how far the calls are loaded (R-10). */
export interface TelephonyStatus {
  apiConfigured: boolean;
  webhookConfigured: boolean;
  recentUntil: string | null;
  historyReachedAt: string | null;
  historyComplete: boolean;
  lastRunAt: string | null;
  lastError: string | null;
  callCount: number;
}

/** An internal number of Binotel tied to a manager (R-09). */
export interface InternalLine {
  id: string;
  number: string;
  staffUserId: number;
  staffName: string;
  callCount: number;
  /** The employee name Binotel sent last for this number. */
  binotelName: string | null;
}

/** A number seen in calls that no manager is tied to yet. */
export interface UnassignedLine {
  number: string;
  callCount: number;
  binotelName: string | null;
}

export interface InternalLines {
  lines: InternalLine[];
  unassigned: UnassignedLine[];
}

export interface TelephonyStaffMember {
  id: number;
  name: string;
}

/** The form of the internal number drawer; staffUserId 0 means nobody is chosen. */
export interface InternalLineForm {
  number: string;
  staffUserId: number;
}
