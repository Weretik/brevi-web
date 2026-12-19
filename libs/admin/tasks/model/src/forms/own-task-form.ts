import { dueAtFromForm, localDate, localTime } from './task-form';
import { taskLimits } from '../validators/task-form-validation';

import type { TaskDetail } from '../entities/manager-task';

/** What the manager will do next with the client (правка 19.12 п.54). */
export const ownTaskActions = [
  { value: 'call', label: 'Подзвонити' },
  { value: 'write', label: 'Написати' },
  { value: 'meet', label: 'Зустрітися' },
  { value: 'other', label: 'Інше' },
] as const;

export type OwnTaskAction = (typeof ownTaskActions)[number]['value'];

/** «Додати завдання» of a client card: a task the manager gives himself about this client. */
export interface OwnTaskFormValues {
  /** 0 for a new task, else the loaded one. */
  readonly version: number;
  readonly action: OwnTaskAction;
  /** What exactly; required for «Інше». */
  readonly details: string;
  readonly description: string;
  /** `yyyy-mm-dd`. */
  readonly dueDate: string;
  /** `hh:mm`. */
  readonly dueTime: string;
}

export type OwnTaskFormErrors = Partial<Record<'details' | 'description' | 'due', string>>;

const labelOf = (action: OwnTaskAction) =>
  ownTaskActions.find((item) => item.value === action)?.label ?? 'Інше';

/** A call tomorrow at 10:00 by default. */
export function emptyOwnTaskForm(now: Date): OwnTaskFormValues {
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  return {
    version: 0,
    action: 'call',
    details: '',
    description: '',
    dueDate: localDate(tomorrow),
    dueTime: '10:00',
  };
}

/** «Подзвонити: уточнити тираж»; «Інше» is the details alone. */
export function ownTaskTitle(values: Pick<OwnTaskFormValues, 'action' | 'details'>): string {
  const details = values.details.trim();
  if (values.action === 'other') return details;
  return details ? `${labelOf(values.action)}: ${details}` : labelOf(values.action);
}

/** A saved task back in the form: a title that starts with an action keeps it, any other is «Інше». */
export function ownTaskFormFromDetail(task: TaskDetail): OwnTaskFormValues {
  const due = new Date(task.dueAt);
  const known = ownTaskActions.find(
    (item) =>
      item.value !== 'other' &&
      (task.title === item.label || task.title.startsWith(`${item.label}: `)),
  );
  return {
    version: task.version,
    action: known?.value ?? 'other',
    details: known ? task.title.slice(known.label.length).replace(/^: /, '') : task.title,
    description: task.description ?? '',
    dueDate: localDate(due),
    dueTime: localTime(due),
  };
}

/** The same limits as the server, shown before saving. */
export function validateOwnTaskForm(values: OwnTaskFormValues): OwnTaskFormErrors {
  const errors: OwnTaskFormErrors = {};
  const title = ownTaskTitle(values);
  if (!title) errors.details = 'Напишіть, що зробити.';
  else if (title.length > taskLimits.title)
    errors.details = `Не більше ${taskLimits.title} символів.`;
  if (values.description.trim().length > taskLimits.description)
    errors.description = `Не більше ${taskLimits.description} символів.`;
  if (dueAtFromForm(values) === null) errors.due = 'Вкажіть дату і час.';
  return errors;
}
