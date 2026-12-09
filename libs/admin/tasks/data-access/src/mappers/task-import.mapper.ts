import type { components } from '@admin/shared/contracts';
import type { TasksImportResult } from '@admin/tasks/model';

export const mapTasksImportResult = (
  value: components['schemas']['ImportTasksFromKeepinCrmResponse'],
): TasksImportResult => ({
  received: value.received,
  added: value.added,
  updated: value.updated,
  unchanged: value.unchanged,
  changedInBrevi: value.changedInBrevi,
  oldCompletedSkipped: value.oldCompletedSkipped,
  assigneeNotFound: value.assigneeNotFound,
  linkedToCustomer: value.linkedToCustomer,
  linkedToLead: value.linkedToLead,
  skipped: value.skipped,
});
