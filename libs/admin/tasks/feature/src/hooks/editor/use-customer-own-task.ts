import { adminApiErrorMessage } from '@admin/shared/api-client';
import {
  useCreateOwnTaskMutation,
  useEditOwnTaskMutation,
  useGetTaskQuery,
} from '@admin/tasks/data-access';
import { emptyOwnTaskForm, ownTaskFormFromDetail, validateOwnTaskForm } from '@admin/tasks/model';
import { useState } from 'react';

import type { OwnTaskFormValues, TaskDetail } from '@admin/tasks/model';

type Mode = { kind: 'create' } | { kind: 'open'; id: number };

const failed = 'Не вдалося зберегти завдання. Спробуйте ще раз.';

/** A task the person may change here: given by himself to himself. */
export const isOwnTask = (task: TaskDetail) => task.author.userId === task.assignee.userId;

/**
 * «Додати завдання» and «Редагувати» on a client card (правка 19.12 п.54): the dialog's mode, the
 * loaded task, the form and its save. A task from somebody else opens read-only.
 */
export function useCustomerOwnTask(customerPublicId: string) {
  const [mode, setMode] = useState<Mode | null>(null);
  const [values, setValues] = useState<OwnTaskFormValues>(() => emptyOwnTaskForm(new Date()));
  const [showErrors, setShowErrors] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const openId = mode?.kind === 'open' ? mode.id : null;
  const detail = useGetTaskQuery(openId ?? 0, { skip: openId === null });
  const task = openId !== null ? (detail.data ?? null) : null;
  const [create, createState] = useCreateOwnTaskMutation();
  const [edit, editState] = useEditOwnTaskMutation();
  const errors = validateOwnTaskForm(values);

  // The opened own task fills the form once per loaded version (state adjusted while rendering).
  const [filledFrom, setFilledFrom] = useState<string | null>(null);
  const loadedKey = task && isOwnTask(task) ? `${task.id}:${task.version}` : null;
  if (task && loadedKey && loadedKey !== filledFrom) {
    setFilledFrom(loadedKey);
    setValues(ownTaskFormFromDetail(task));
  }

  function reset(next: Mode | null) {
    setMode(next);
    setShowErrors(false);
    setError(null);
  }

  return {
    mode,
    task,
    loading: openId !== null && detail.isFetching && !task,
    loadError: detail.isError ? adminApiErrorMessage(detail.error, failed) : null,
    editable: mode?.kind === 'create' || (task !== null && isOwnTask(task)),
    values,
    errors,
    showErrors,
    error,
    saving: createState.isLoading || editState.isLoading,
    create: () => {
      setValues(emptyOwnTaskForm(new Date()));
      reset({ kind: 'create' });
    },
    open: (id: number) => {
      setFilledFrom(null);
      reset({ kind: 'open', id });
    },
    close: () => reset(null),
    change: (patch: Partial<OwnTaskFormValues>) =>
      setValues((current) => ({ ...current, ...patch })),
    submit: async () => {
      setShowErrors(true);
      if (!mode || Object.keys(errors).length > 0 || createState.isLoading || editState.isLoading)
        return;
      setError(null);
      try {
        if (mode.kind === 'create') await create({ customerPublicId, values }).unwrap();
        else await edit({ id: mode.id, customerPublicId, values }).unwrap();
        reset(null);
      } catch (cause) {
        setError(adminApiErrorMessage(cause, failed));
      }
    },
  };
}

export type CustomerOwnTask = ReturnType<typeof useCustomerOwnTask>;
