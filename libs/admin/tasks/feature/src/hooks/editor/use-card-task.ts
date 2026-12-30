import { adminApiErrorMessage } from '@admin/shared/api-client';
import {
  useCreateOwnTaskMutation,
  useCreateTaskMutation,
  useEditOwnTaskMutation,
  useEditTaskMutation,
  useGetTaskAssigneesQuery,
  useGetTaskQuery,
} from '@admin/tasks/data-access';
import {
  assigneeOptions,
  cardTaskEdit,
  emptyOwnTaskForm,
  givenTaskForm,
  managedTaskForm,
  ownTaskFormFromDetail,
  validateOwnTaskForm,
} from '@admin/tasks/model';
import { useState } from 'react';

import type { CardTaskAccess, CardTaskSubject, OwnTaskFormValues } from '@admin/tasks/model';

/** `move` is «Перенести»: only the date and the time of the opened task. */
type Mode = { kind: 'create' } | { kind: 'open'; id: number } | { kind: 'move'; id: number };

const failed = 'Не вдалося зберегти завдання. Спробуйте ще раз.';

/**
 * Tasks of a client or lead card (правка 19.12 п.54, правка 74): «Додати завдання», «Редагувати» and
 * «Перенести» change the one stored task, so the card, «Мій день» and «Усі завдання» show the same.
 * A person without «Завдання менеджерам» changes only own tasks; another one opens read-only. On a lead
 * card whoever may give tasks also picks the manager, the lead's owner by default; an owner without the
 * «Менеджер» role (a director leading the lead) gives the task to themselves as an own one.
 */
export function useCardTask(subject: CardTaskSubject, access: CardTaskAccess) {
  const [mode, setMode] = useState<Mode | null>(null);
  const [values, setValues] = useState<OwnTaskFormValues>(() => emptyOwnTaskForm(new Date()));
  const [assigneeUserId, setAssigneeUserId] = useState<number | null>(null);
  const [showErrors, setShowErrors] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const openId = mode && mode.kind !== 'create' ? mode.id : null;
  const detail = useGetTaskQuery(openId ?? 0, { skip: openId === null });
  const task = openId !== null && detail.data?.id === openId ? detail.data : null;
  const giving = mode?.kind === 'create' && subject.kind === 'lead' && access.canGive;
  const assignees = useGetTaskAssigneesQuery(undefined, { skip: !giving });
  const [createOwn, createOwnState] = useCreateOwnTaskMutation();
  const [create, createState] = useCreateTaskMutation();
  const [editOwn, editOwnState] = useEditOwnTaskMutation();
  const [edit, editState] = useEditTaskMutation();
  const saving = [createOwnState, createState, editOwnState, editState].some((x) => x.isLoading);
  const editAs = task ? cardTaskEdit(task, access) : null;
  const errors = validateOwnTaskForm(values);
  const managers = assignees.data ?? [];
  const leadOwner = subject.kind === 'lead' ? subject.owner : null;
  const viewerLeads = access.canAdd && leadOwner?.userId === access.viewerUserId;
  const choices = assigneeOptions(managers, viewerLeads ? leadOwner : null);
  const assigneeMissing = giving && !choices.some((person) => person.userId === assigneeUserId);

  // The opened task fills the form once per loaded version (state adjusted while rendering).
  const [filledFrom, setFilledFrom] = useState<string | null>(null);
  const loadedKey = task && editAs ? `${task.id}:${task.version}` : null;
  if (task && loadedKey && loadedKey !== filledFrom) {
    setFilledFrom(loadedKey);
    setValues(ownTaskFormFromDetail(task));
  }

  function reset(next: Mode | null) {
    setMode(next);
    setShowErrors(false);
    setError(null);
  }

  function save(): Promise<unknown> {
    const customerPublicId = subject.kind === 'customer' ? subject.publicId : null;
    if (task) {
      if (editAs === 'manage')
        return edit({ id: task.id, values: managedTaskForm(task, values) }).unwrap();
      const customer = customerPublicId ?? task.customerPublicId;
      return editOwn({ id: task.id, customerPublicId: customer, values }).unwrap();
    }
    const givenToManager = managers.some((manager) => manager.userId === assigneeUserId);
    if (giving && assigneeUserId !== null && givenToManager)
      return create(givenTaskForm(values, assigneeUserId, subject)).unwrap();
    const leadId = subject.kind === 'lead' ? subject.id : null;
    return createOwn({ customerPublicId, leadId, values }).unwrap();
  }

  const openAs = (kind: 'open' | 'move') => (id: number) => {
    setFilledFrom(null);
    reset({ kind, id });
  };

  return {
    mode,
    task,
    loading: openId !== null && detail.isFetching && !task,
    loadError: detail.isError ? adminApiErrorMessage(detail.error, failed) : null,
    editable: mode?.kind === 'create' || editAs !== null,
    values,
    errors,
    showErrors,
    error,
    saving,
    /** The managers to choose from, or null when the task is for oneself. */
    assignees: giving ? choices : null,
    assigneeUserId: assigneeMissing ? null : assigneeUserId,
    assigneeError: showErrors && assigneeMissing ? 'Оберіть менеджера.' : undefined,
    setAssignee: setAssigneeUserId,
    create: () => {
      setValues(emptyOwnTaskForm(new Date()));
      setAssigneeUserId(leadOwner?.userId ?? null);
      reset({ kind: 'create' });
    },
    open: openAs('open'),
    move: openAs('move'),
    close: () => reset(null),
    change: (patch: Partial<OwnTaskFormValues>) =>
      setValues((current) => ({ ...current, ...patch })),
    submit: async () => {
      setShowErrors(true);
      if (!mode || Object.keys(errors).length > 0 || assigneeMissing || saving) return;
      if (mode.kind !== 'create' && !editAs) return;
      setError(null);
      try {
        await save();
        reset(null);
      } catch (cause) {
        setError(adminApiErrorMessage(cause, failed));
      }
    },
  };
}

export type CardTask = ReturnType<typeof useCardTask>;
