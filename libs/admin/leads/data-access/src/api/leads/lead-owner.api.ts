import { apiCall, apiClient } from '@admin/shared/api-client';

import { leadsBaseApi } from './leads-base-api';
import { leadChanged } from './leads.api';
import { toLeadApiError } from '../../errors/lead-api-error';
import { mapLeadDetail, mapLeadManagers } from '../../mappers/lead.mapper';

import type { LeadDetail, LeadPerson } from '@admin/leads/model';

/** «Менеджер» of «Ліди»: who may hold a lead and the change of the owner (null frees the lead). */
export const leadOwnerApi = leadsBaseApi.injectEndpoints({
  endpoints: (build) => ({
    getLeadManagers: build.query<readonly LeadPerson[], void>({
      queryFn: (_arg, { signal }) =>
        apiCall(
          apiClient.GET('/api/crm/leads/managers', { signal }),
          mapLeadManagers,
          toLeadApiError,
        ),
    }),
    assignLeadOwner: build.mutation<
      LeadDetail,
      { id: number; ownerUserId: number | null; version: number }
    >({
      queryFn: ({ id, ownerUserId, version }, { signal }) =>
        apiCall(
          apiClient.PUT('/api/crm/leads/{id}/owner', {
            params: { path: { id } },
            body: { ownerUserId, version },
            signal,
          }),
          mapLeadDetail,
          toLeadApiError,
        ),
      // A refused change (another manager took it first) reloads the list too, so the row shows the real owner.
      invalidatesTags: (_result, error, { id }) =>
        error
          ? [
              { type: 'LeadList', id: 'LIST' },
              { type: 'Lead', id },
            ]
          : leadChanged(error, id),
    }),
  }),
});

export const { useAssignLeadOwnerMutation, useGetLeadManagersQuery } = leadOwnerApi;
