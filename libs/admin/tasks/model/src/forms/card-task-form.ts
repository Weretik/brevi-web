import { ownTaskTitle } from './own-task-form';
import { emptyTaskForm, taskFormFromDetail } from './task-form';

import type { OwnTaskFormValues } from './own-task-form';
import type { TaskFormValues } from './task-form';
import type { CardTaskAccess, CardTaskSubject } from '../entities/card-tasks';
import type { TaskDetail } from '../entities/manager-task';

/** How the person saves an opened task: as its manager, as their own task, or not at all (TSK-001 R-02). */
export type CardTaskEdit = 'manage' | 'own' | null;

export function cardTaskEdit(task: TaskDetail, access: CardTaskAccess): CardTaskEdit {
  if (access.canManage) return 'manage';
  const own =
    task.author.userId === access.viewerUserId && task.assignee.userId === access.viewerUserId;
  return own && access.canAdd ? 'own' : null;
}

const changed = (values: OwnTaskFormValues) => ({
  title: ownTaskTitle(values),
  description: values.description,
  dueDate: values.dueDate,
  dueTime: values.dueTime,
});

/** The card's form over the loaded task: manager, urgency, client, lead and steps stay as they are. */
export const managedTaskForm = (task: TaskDetail, values: OwnTaskFormValues): TaskFormValues => ({
  ...taskFormFromDetail(task),
  ...changed(values),
  version: values.version,
});

/** A new task for a manager about the card's client or lead. */
export const givenTaskForm = (
  values: OwnTaskFormValues,
  assigneeUserId: number,
  subject: CardTaskSubject,
): TaskFormValues => ({
  ...emptyTaskForm(new Date(), assigneeUserId),
  ...changed(values),
  customer: subject.kind === 'customer' ? { publicId: subject.publicId, name: subject.name } : null,
  lead: subject.kind === 'lead' ? { id: subject.id, company: subject.name } : null,
});
