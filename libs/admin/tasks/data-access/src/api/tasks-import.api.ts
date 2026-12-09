import { apiCall, apiClient } from '@admin/shared/api-client';

import { tasksBaseApi } from './tasks-base-api';
import { toTasksImportError } from '../errors/task-api-error';
import { mapTasksImportResult } from '../mappers/task-import.mapper';

import type { TasksImportResult } from '@admin/tasks/model';

/**
 * «Оновити з KeepinCRM» (backend TSK-002): 409 (another import runs) and 503 (KeepinCRM failed,
 * nothing changed) carry the server's Ukrainian text, shown as it is. Success refreshes the list,
 * the board, the overview and every open task.
 */
export const tasksImportApi = tasksBaseApi.injectEndpoints({
  endpoints: (build) => ({
    importTasksFromKeepinCrm: build.mutation<TasksImportResult, void>({
      queryFn: (_arg, { signal }) =>
        apiCall(
          apiClient.POST('/api/crm/tasks/keepincrm-import', { signal }),
          mapTasksImportResult,
          toTasksImportError,
        ),
      invalidatesTags: (_result, error) => (error ? [] : ['ManagerTaskList', 'ManagerTask']),
    }),
  }),
});

export const { useImportTasksFromKeepinCrmMutation } = tasksImportApi;
