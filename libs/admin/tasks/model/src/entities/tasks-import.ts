/** What one «Оновити з KeepinCRM» did on «Завдання менеджерам» (backend TSK-002 R-07). */
export interface TasksImportResult {
  readonly received: number;
  readonly added: number;
  readonly updated: number;
  readonly unchanged: number;
  /** Imported earlier and changed in Brevi since: Brevi wins, KeepinCRM is ignored. */
  readonly changedInBrevi: number;
  /** Completed more than 90 days ago: not imported. */
  readonly oldCompletedSkipped: number;
  /** The KeepinCRM responsible is no Brevi manager: the task went to whoever pressed the button. */
  readonly assigneeNotFound: number;
  readonly linkedToCustomer: number;
  readonly linkedToLead: number;
  /** Tasks Brevi refused, as «#id: reason». */
  readonly skipped: readonly string[];
}
