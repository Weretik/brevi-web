import type { TaskAssignee, TaskPerson } from '../entities/manager-task';

/** The managers to choose from plus a person the task may keep although they have no «Менеджер» role. */
export const assigneeOptions = (
  managers: readonly TaskAssignee[],
  person: TaskPerson | null,
): readonly TaskAssignee[] =>
  person && !managers.some((manager) => manager.userId === person.userId)
    ? [{ ...person, email: null }, ...managers]
    : managers;
