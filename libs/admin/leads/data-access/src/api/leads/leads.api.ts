import { apiCall, apiClient } from '@admin/shared/api-client';

import { leadsBaseApi } from './leads-base-api';
import { toLeadApiError } from '../../errors/lead-api-error';
import { toCreateLeadInput, toRecordLeadCallInput } from '../../mappers/lead-input.mapper';
import { mapLeadCallResults } from '../../mappers/lead-stats.mapper';
import { mapLeadDetail, mapLeadPage } from '../../mappers/lead.mapper';
import { mapLeadMyDay } from '../../mappers/my-day.mapper';

import type {
  LeadCallFormValues,
  LeadCallResult,
  LeadDetail,
  LeadListQuery,
  LeadMyDay,
  LeadPage,
  NewLeadFormValues,
} from '@admin/leads/model';

const list = [{ type: 'LeadList' as const, id: 'LIST' }];
const references = [{ type: 'LeadReference' as const, id: 'LIST' }];

/** A new owner and a call refresh the lists, «Мій день», the lead and «Мої завдання». */
export const leadChanged = (error: unknown, id: number) =>
  error
    ? []
    : [...list, { type: 'Lead' as const, id }, { type: 'ManagerTaskList' as const, id: 'LIST' }];

export const leadsApi = leadsBaseApi.injectEndpoints({
  endpoints: (build) => ({
    listLeads: build.query<LeadPage, LeadListQuery>({
      queryFn: (query, { signal }) =>
        apiCall(
          apiClient.GET('/api/crm/leads', {
            params: {
              query: {
                search: query.search.trim() || undefined,
                scope: query.scope,
                source: query.source ?? undefined,
                category: query.category ?? undefined,
                page: query.page,
                pageSize: query.pageSize,
              },
            },
            signal,
          }),
          mapLeadPage,
          toLeadApiError,
        ),
      providesTags: list,
    }),
    /** The call queue of the manager desk; the «Мій день» page reads `getMyDay`. */
    getLeadMyDay: build.query<LeadMyDay, void>({
      queryFn: (_arg, { signal }) =>
        apiCall(apiClient.GET('/api/crm/leads/my-day', { signal }), mapLeadMyDay, toLeadApiError),
      providesTags: list,
    }),
    getLeadCallResults: build.query<readonly LeadCallResult[], void>({
      queryFn: (_arg, { signal }) =>
        apiCall(
          apiClient.GET('/api/crm/leads/call-results', { signal }),
          mapLeadCallResults,
          toLeadApiError,
        ),
      providesTags: references,
    }),
    getLead: build.query<LeadDetail, number>({
      queryFn: (id, { signal }) =>
        apiCall(
          apiClient.GET('/api/crm/leads/{id}', { params: { path: { id: id } }, signal }),
          mapLeadDetail,
          toLeadApiError,
        ),
      providesTags: (_result, _error, id) => [{ type: 'Lead', id }],
    }),
    /** `requestId` is one per attempt: a repeated press returns the lead without a second call. */
    recordLeadCall: build.mutation<
      LeadDetail,
      { id: number; version: number; values: LeadCallFormValues; requestId: string }
    >({
      queryFn: ({ id, version, values, requestId }, { signal }) =>
        apiCall(
          apiClient.POST('/api/crm/leads/{id}/calls', {
            params: { path: { id: id } },
            body: { ...toRecordLeadCallInput(values, version), requestId },
            signal,
          }),
          mapLeadDetail,
          toLeadApiError,
        ),
      invalidatesTags: (_result, error, { id }) => leadChanged(error, id),
    }),
    /** «Додати ліда»: a repeat with the same `requestId` returns the first lead (409 for another company twin). */
    createLead: build.mutation<LeadDetail, { values: NewLeadFormValues; requestId: string }>({
      queryFn: ({ values, requestId }, { signal }) =>
        apiCall(
          apiClient.POST('/api/crm/leads', { body: toCreateLeadInput(values, requestId), signal }),
          mapLeadDetail,
          toLeadApiError,
        ),
      invalidatesTags: (_result, error) => (error ? [] : list),
    }),
  }),
});

export const {
  useGetLeadCallResultsQuery,
  useGetLeadMyDayQuery,
  useGetLeadQuery,
  useListLeadsQuery,
  useCreateLeadMutation,
  useRecordLeadCallMutation,
} = leadsApi;
