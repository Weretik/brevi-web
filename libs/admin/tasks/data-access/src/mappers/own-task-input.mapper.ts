import { dueAtFromForm, ownTaskTitle } from '@admin/tasks/model';

import type { components } from '@admin/shared/contracts';
import type { OwnTaskFormValues } from '@admin/tasks/model';

type CreateBody = components['schemas']['CreateOwnTaskInput'];
type EditBody = components['schemas']['EditOwnTaskInput'];

/** «Додати завдання» of a client or lead card as the server takes it; call after `validateOwnTaskForm`. */
export function toCreateOwnTaskBody(
  values: OwnTaskFormValues,
  customerPublicId: string | null,
  leadId: number | null = null,
): CreateBody {
  const dueAt = dueAtFromForm(values);
  if (dueAt === null) throw new Error('Форма завдання не заповнена.');
  return {
    title: ownTaskTitle(values),
    dueAt,
    description: values.description.trim() || null,
    customerPublicId,
    leadId,
  };
}

/** «Редагувати» an own task: the same fields and the loaded version; its lead stays. */
export function toEditOwnTaskBody(
  values: OwnTaskFormValues,
  customerPublicId: string | null,
): EditBody {
  const { title, dueAt, description } = toCreateOwnTaskBody(values, customerPublicId);
  return { version: values.version, title, dueAt, description, customerPublicId };
}
