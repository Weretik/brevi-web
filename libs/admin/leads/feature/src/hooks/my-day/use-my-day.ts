import { useGetMyDayQuery } from '@admin/leads/data-access';
import { splitMyDayTasks } from '@admin/leads/model';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useChangeTaskStatusMutation } from '@admin/tasks/data-access';
import { useRef, useState } from 'react';

import type { MyDayTask } from '@admin/leads/model';

/**
 * «Мій день»: own leads and tasks of the chosen day. The checkbox of a task is «Готово» of «Мої завдання» (the same request),
 * one task at a time; the day reloads after it.
 */
export function useMyDay(date: string, notify: (message: string) => void) {
  const query = useGetMyDayQuery(date);
  // Another day never shows under the chosen date while it loads.
  const day = { ...query, data: query.currentData };
  const [changeStatus] = useChangeTaskStatusMutation();
  const [doneId, setDoneId] = useState<number | null>(null);
  const pending = useRef(false);

  async function done(task: MyDayTask) {
    if (pending.current) return;
    pending.current = true;
    setDoneId(task.id);
    try {
      await changeStatus({ id: task.id, version: task.version, status: 'Done' }).unwrap();
      notify(`Готово: ${task.title}`);
    } catch (error) {
      notify(adminApiErrorMessage(error, 'Не вдалося позначити завдання виконаним.'));
    } finally {
      pending.current = false;
      setDoneId(null);
    }
  }

  return {
    day: day.data,
    tasks: day.data ? splitMyDayTasks(day.data.tasks) : null,
    loading: day.isFetching && !day.data,
    error: day.isError
      ? adminApiErrorMessage(day.error, 'Не вдалося завантажити «Мій день».')
      : null,
    retry: () => void day.refetch(),
    doneId,
    done: (task: MyDayTask) => void done(task),
  };
}

export type MyDayState = ReturnType<typeof useMyDay>;
