import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useChangeTaskStatusMutation } from '@admin/tasks/data-access';
import { useRef, useState } from 'react';

import type { TaskSummary } from '@admin/tasks/model';

/** «Виконано» of a task on a card: one at a time; the lists and «Мій день» reload after it. */
export function useCompleteTask() {
  const [change, state] = useChangeTaskStatusMutation();
  const [error, setError] = useState<string | null>(null);
  const pending = useRef(false);

  async function complete(task: TaskSummary) {
    if (pending.current) return;
    pending.current = true;
    setError(null);
    try {
      await change({ id: task.id, version: task.version, status: 'Done' }).unwrap();
    } catch (cause) {
      setError(adminApiErrorMessage(cause, 'Не вдалося позначити завдання виконаним.'));
    } finally {
      pending.current = false;
    }
  }

  return {
    busy: state.isLoading,
    error,
    clearError: () => setError(null),
    complete: (task: TaskSummary) => void complete(task),
  };
}
