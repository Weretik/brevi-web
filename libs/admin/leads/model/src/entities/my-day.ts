import type { LeadSummary } from './lead';

/**
 * The block of «Мій день» a task belongs to: from somebody else, linked to a client or a lead, or written by the
 * manager for himself. The server decides it.
 */
export type MyDayTaskGroup = 'FromManager' | 'Crm' | 'Own';

export interface MyDayTask {
  readonly id: number;
  readonly number: string;
  readonly title: string;
  readonly description: string | null;
  readonly status: 'New' | 'InProgress' | 'Done';
  readonly group: MyDayTaskGroup;
  readonly isUrgent: boolean;
  readonly isOverdue: boolean;
  readonly dueAt: string;
  readonly authorName: string;
  readonly customerPublicId: string | null;
  readonly customerName: string | null;
  readonly leadId: number | null;
  readonly leadCompany: string | null;
  readonly version: number;
}

/** «Мій день» of one day: own leads to call, own tasks due that day (done ones last), and the header counts. */
export interface MyDay {
  readonly leads: readonly LeadSummary[];
  readonly tasks: readonly MyDayTask[];
  /** Open tasks of other days whose time has passed. */
  readonly overdueTasks: readonly MyDayTask[];
  readonly freeLeads: number;
  readonly overdue: number;
  readonly callsToday: number;
  readonly at: string;
}

/** The call queue of the manager desk (`GET /api/crm/leads/my-day`); the «Мій день» page reads {@link MyDay}. */
export interface LeadMyDay {
  readonly queue: readonly LeadSummary[];
  readonly later: readonly LeadSummary[];
  readonly callsToday: number;
  readonly plannedToday: number;
  readonly free: number;
}
