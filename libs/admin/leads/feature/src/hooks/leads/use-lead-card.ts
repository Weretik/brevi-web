import { useGetLeadCallResultsQuery, useGetLeadQuery } from '@admin/leads/data-access';
import { adminApiErrorMessage } from '@admin/shared/api-client';

import { useLeadCall } from './use-lead-call';
import { useLeadConversion } from '../conversion/use-lead-conversion';

/** The lead card: the lead, the call results of «Довідники» , the call form and the conversion to a client. */
export function useLeadCard(leadId: number | null, notify: (message: string) => void) {
  const lead = useGetLeadQuery(leadId ?? 0, { skip: leadId === null });
  const results = useGetLeadCallResultsQuery(undefined, { skip: leadId === null });
  const detail = lead.data && lead.data.id === leadId ? lead.data : undefined;
  const active = (results.data ?? []).filter((x) => x.isActive);
  const call = useLeadCall(detail, active, notify);
  const conversion = useLeadConversion(detail, notify);

  return {
    leadId,
    lead: detail,
    loading: !detail && (lead.isFetching || lead.isLoading),
    error: lead.isError
      ? adminApiErrorMessage(lead.error, 'Не вдалося відкрити лід.')
      : results.isError
        ? adminApiErrorMessage(results.error, 'Не вдалося завантажити результати дзвінків.')
        : null,
    results: active,
    call,
    conversion,
  };
}

export type LeadCard = ReturnType<typeof useLeadCard>;
