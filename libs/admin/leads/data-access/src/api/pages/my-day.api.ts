import { apiCall, apiClient } from '@admin/shared/api-client';

import { toLeadApiError } from '../../errors/lead-api-error';
import { toCreateOwnTaskInput } from '../../mappers/lead-input.mapper';
import { mapMyDay } from '../../mappers/my-day.mapper';
import { leadsBaseApi } from '../leads/leads-base-api';

import type { MyDay, OwnTaskFormValues } from '@admin/leads/model';

const tasks = [{ type: 'ManagerTaskList' as const, id: 'LIST' }];

/**
 * «Мій день»: own leads and tasks of the chosen day (`yyyy-mm-dd`, Kyiv). It reloads after a lead change (`LeadList`) and after any task change
 * (`ManagerTaskList`), including «Готово» from «Мої завдання».
 */
export const myDayApi = leadsBaseApi.injectEndpoints({
  endpoints: (build) => ({
    getMyDay: build.query<MyDay, string>({
      queryFn: (date, { signal }) =>
        apiCall(
          apiClient.GET('/api/crm/my-day', { params: { query: { date } }, signal }),
          mapMyDay,
          toLeadApiError,
        ),
      providesTags: [{ type: 'LeadList', id: 'LIST' }, ...tasks],
    }),
    /** «Мої нагадування собі»: a task for oneself; it also shows in «Мої завдання». */
    createMyDayTask: build.mutation<null, OwnTaskFormValues>({
      queryFn: (values, { signal }) =>
        apiCall(
          apiClient.POST('/api/crm/my-day/tasks', {
            body: toCreateOwnTaskInput(values, new Date()),
            signal,
          }),
          () => null,
          toLeadApiError,
        ),
      invalidatesTags: (_result, error) => (error ? [] : tasks),
    }),
  }),
});

export const { useCreateMyDayTaskMutation, useGetMyDayQuery } = myDayApi;
