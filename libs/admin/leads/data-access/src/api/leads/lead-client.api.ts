import { apiCall, apiClient } from '@admin/shared/api-client';

import { leadsBaseApi } from './leads-base-api';
import { leadChanged } from './leads.api';
import { toLeadApiError } from '../../errors/lead-api-error';
import {
  mapCustomerLeads,
  mapLeadClientMatches,
  toConvertLeadInput,
} from '../../mappers/lead-client.mapper';
import { mapLeadDetail } from '../../mappers/lead.mapper';

import type {
  CustomerLead,
  LeadClientMatches,
  LeadConversion,
  LeadDetail,
} from '@admin/leads/model';

export interface ConvertLeadArgs {
  readonly id: number;
  readonly version: number;
  readonly conversion: LeadConversion;
  readonly requestId: string;
}

/** «Перетворити на клієнта» (LEAD-003): matching client cards, the conversion and the leads of a client card. */
export const leadClientApi = leadsBaseApi.injectEndpoints({
  endpoints: (build) => ({
    getLeadClientMatches: build.query<LeadClientMatches, { id: number; taxCode: string }>({
      queryFn: ({ id, taxCode }, { signal }) =>
        apiCall(
          apiClient.GET('/api/crm/leads/{id}/client-matches', {
            params: { path: { id }, query: { taxCode: taxCode || undefined } },
            signal,
          }),
          mapLeadClientMatches,
          toLeadApiError,
        ),
      providesTags: (_result, _error, { id }) => [{ type: 'Lead', id }],
    }),
    /** A repeat with the same `requestId` returns the lead converted by the first one. */
    convertLead: build.mutation<LeadDetail, ConvertLeadArgs>({
      queryFn: ({ id, version, conversion, requestId }, { signal }) =>
        apiCall(
          apiClient.POST('/api/crm/leads/{id}/convert', {
            params: { path: { id } },
            body: toConvertLeadInput(conversion, version, requestId),
            signal,
          }),
          mapLeadDetail,
          toLeadApiError,
        ),
      // A refusal (somebody converted the lead or added the card meanwhile) reloads the lead and its matches.
      invalidatesTags: (_result, error, { id }) =>
        error ? [{ type: 'Lead', id }] : [...leadChanged(error, id), 'Customer'],
    }),
    getCustomerLeads: build.query<readonly CustomerLead[], string>({
      queryFn: (customerId, { signal }) =>
        apiCall(
          apiClient.GET('/api/crm/leads/by-customer/{customerId}', {
            params: { path: { customerId } },
            signal,
          }),
          mapCustomerLeads,
          toLeadApiError,
        ),
      providesTags: (_result, _error, id) => [{ type: 'Customer', id }],
    }),
  }),
});

export const { useConvertLeadMutation, useGetCustomerLeadsQuery, useGetLeadClientMatchesQuery } =
  leadClientApi;
