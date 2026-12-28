import { apiCall, apiClient } from '@admin/shared/api-client';

import { tasksBaseApi } from './tasks-base-api';
import { toTaskApiError } from '../errors/task-api-error';
import { toCreateOwnTaskBody, toEditOwnTaskBody } from '../mappers/own-task-input.mapper';
import { mapTaskDetail } from '../mappers/task.mapper';

import type { OwnTaskFormValues, TaskDetail } from '@admin/tasks/model';

const list = [{ type: 'ManagerTaskList' as const, id: 'LIST' }];

interface OwnTaskIntent {
  readonly customerPublicId: string | null;
  readonly values: OwnTaskFormValues;
}

/**
 * «Додати завдання» and «Редагувати» an own task from a client or lead card (правка 19.12
 * п.54, правка 74), through «Мій день»: the task is the signed-in person's own, about this client or lead. Both refresh the lists and
 * «Мій день».
 */
export const ownTasksApi = tasksBaseApi.injectEndpoints({
  endpoints: (build) => ({
    createOwnTask: build.mutation<TaskDetail, OwnTaskIntent & { readonly leadId: number | null }>({
      queryFn: ({ customerPublicId, leadId, values }, { signal }) =>
        apiCall(
          apiClient.POST('/api/crm/my-day/tasks', {
            body: toCreateOwnTaskBody(values, customerPublicId, leadId),
            signal,
          }),
          mapTaskDetail,
          toTaskApiError,
        ),
      invalidatesTags: (_result, error) => (error ? [] : list),
    }),
    editOwnTask: build.mutation<TaskDetail, OwnTaskIntent & { readonly id: number }>({
      queryFn: ({ id, customerPublicId, values }, { signal }) =>
        apiCall(
          apiClient.PUT('/api/crm/my-day/tasks/{id}', {
            params: { path: { id } },
            body: toEditOwnTaskBody(values, customerPublicId),
            signal,
          }),
          mapTaskDetail,
          toTaskApiError,
        ),
      invalidatesTags: (_result, error, { id }) =>
        error ? [] : [...list, { type: 'ManagerTask' as const, id }],
    }),
  }),
});

export const { useCreateOwnTaskMutation, useEditOwnTaskMutation } = ownTasksApi;
