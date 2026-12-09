import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useImportTasksFromKeepinCrmMutation } from '@admin/tasks/data-access';
import { describeTasksImport } from '@admin/tasks/model';
import { useRef, useState } from 'react';

export interface TasksImportNotice {
  text: string;
  ok: boolean;
}

/**
 * «Оновити з KeepinCRM» (backend TSK-002 R-06): one import at a time from this page, the result line
 * after success (the list, board and overview refresh by their tag), the server's own text on 409 or 503.
 */
export function useTasksImport() {
  const [importTasks, state] = useImportTasksFromKeepinCrmMutation();
  // The mutation state changes a render later; the ref stops a second click before that.
  const running = useRef(false);
  const [notice, setNotice] = useState<TasksImportNotice | null>(null);

  async function run() {
    if (running.current) return;
    running.current = true;
    setNotice(null);
    try {
      setNotice({ text: describeTasksImport(await importTasks().unwrap()), ok: true });
    } catch (error) {
      setNotice({ text: adminApiErrorMessage(error, 'Не вдалося оновити завдання.'), ok: false });
    } finally {
      running.current = false;
    }
  }

  return { run, pending: state.isLoading, notice, closeNotice: () => setNotice(null) };
}
