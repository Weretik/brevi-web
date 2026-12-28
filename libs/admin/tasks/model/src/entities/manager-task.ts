/** What the manager did. «Прострочено» and «Терміново» are lanes, not statuses (TSK-001 R-05). */
export type TaskStatus = 'New' | 'InProgress' | 'Done';

/** Kanban column: overdue wins over urgent (R-06). */
export type TaskLane = 'Overdue' | 'Urgent' | 'Active' | 'Done';

/** «Період» of «Мої завдання»: which done tasks the board shows; open tasks always stay. */
export type TaskBoardPeriod = 'Week' | 'LastWeek' | 'Month' | 'Quarter' | 'Year' | 'All';

/** Filter chips of «Завдання менеджерам». */
/** `All` is the client card: open and done tasks together. */
export type TaskListFilter = 'All' | 'Open' | 'Overdue' | 'Urgent' | 'New' | 'InProgress' | 'Done';

export type TaskEventKind =
  | 'Created'
  | 'Edited'
  | 'Reassigned'
  | 'DueChanged'
  | 'StatusChanged'
  | 'UrgentChanged'
  | 'StepChecked'
  | 'StepUnchecked'
  | 'CustomerLinked';

export interface TaskPerson {
  readonly userId: number;
  readonly name: string;
}

/** A table row or a kanban card. */
export interface TaskSummary {
  readonly id: number;
  readonly number: string;
  readonly title: string;
  readonly status: TaskStatus;
  readonly lane: TaskLane;
  readonly isUrgent: boolean;
  readonly isOverdue: boolean;
  readonly dueAt: string;
  readonly assignee: TaskPerson;
  readonly customerName: string | null;
  /** The company of the lead the task is about. */
  readonly leadCompany: string | null;
  readonly stepsTotal: number;
  readonly stepsDone: number;
  readonly completedAt: string | null;
  readonly updatedAt: string;
  readonly version: number;
  /** When the task was added; the board shows the newest first. */
  readonly createdAt: string;
  /** Imported by «Оновити з KeepinCRM» (TSK-002): shows a small «KeepinCRM» mark. */
  readonly isFromKeepinCrm: boolean;
}

export interface TaskPage {
  readonly items: readonly TaskSummary[];
  readonly total: number;
}

export interface TaskStep {
  readonly id: number;
  readonly text: string;
  readonly isDone: boolean;
}

export interface TaskEvent {
  readonly kind: TaskEventKind;
  readonly by: TaskPerson;
  readonly at: string;
  readonly details: string | null;
}

export interface TaskDetail extends TaskSummary {
  readonly description: string | null;
  readonly author: TaskPerson;
  readonly customerPublicId: string | null;
  /** The lead the task is about: its next call (LEAD-001 R-08) or a task given by hand. */
  readonly leadId: number | null;
  readonly steps: readonly TaskStep[];
  readonly history: readonly TaskEvent[];
  readonly createdAt: string;
}

/** Workload of one manager («Навантаження» tab). */
export interface TaskLoad {
  readonly userId: number;
  readonly name: string;
  readonly open: number;
  readonly overdue: number;
  readonly urgent: number;
  readonly inProgress: number;
  /** Done in the last 7 days. */
  readonly doneLastWeek: number;
  /** Share done by the due time in the last 30 days; null when nothing was done. */
  readonly onTimePercent: number | null;
}

export interface TaskOverview {
  readonly open: number;
  readonly overdue: number;
  readonly urgent: number;
  readonly new: number;
  readonly inProgress: number;
  readonly done: number;
  readonly doneLastWeek: number;
  readonly onTimePercent: number | null;
  readonly load: readonly TaskLoad[];
}

export interface TaskAssignee {
  readonly userId: number;
  readonly name: string;
  readonly email: string | null;
}

/** The signed-in staff member; `isAdmin`: «Завдання менеджерам» sees every task (R-01, R-02, ACC-002). */
export interface TaskViewer {
  readonly userId: number | null;
  readonly isAdmin: boolean;
  /** «Ліди» view: a task can be linked to a lead. */
  readonly canSeeLeads?: boolean;
}

export interface TaskListQuery {
  readonly search: string;
  readonly filter: TaskListFilter;
  readonly assigneeUserId: number | null;
  readonly page: number;
  readonly pageSize: number;
  /** The client card: this client's tasks created in the period (Kyiv days). */
  readonly customerPublicId?: string;
  /** The lead card: this lead's tasks. */
  readonly leadId?: number;
  readonly from?: string;
  readonly to?: string;
}

/** A lead the task is about. */
export interface TaskLeadOption {
  readonly id: number;
  readonly company: string;
}

/** A Crm client the task points to. */
export interface TaskCustomerOption {
  readonly publicId: string;
  readonly name: string;
}
