import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useKeepinCrmImport } from '@admin/shared/ui';
import { useImportTasksFromKeepinCrmMutation } from '@admin/tasks/data-access';
import { describeTasksImport } from '@admin/tasks/model';

/**
 * «Оновити з KeepinCRM» (backend TSK-002 R-06): one import at a time from this page, the result line
 * after success (the list, board and overview refresh by their tag), the server's own text on 409 or 503.
 */
export function useTasksImport() {
  const [importTasks, state] = useImportTasksFromKeepinCrmMutation();
  return useKeepinCrmImport({
    start: () => importTasks().unwrap(),
    pending: state.isLoading,
    describe: describeTasksImport,
    describeError: (error) => adminApiErrorMessage(error, 'Не вдалося оновити завдання.'),
  });
}
