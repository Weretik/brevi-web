import { useGetLeadClientMatchesQuery } from '@admin/leads/data-access';
import { adminApiErrorMessage } from '@admin/shared/api-client';

import { useDebouncedValue } from './use-debounced-value';

/** Client cards like the lead, read again for every opening of the window and every new ЄДРПОУ. */
export function useLeadClientMatches(leadId: number | null, taxCode: string) {
  const code = taxCode.trim();
  const settled = useDebouncedValue(code);
  const query = useGetLeadClientMatchesQuery(
    { id: leadId ?? 0, taxCode: settled },
    { skip: leadId === null, refetchOnMountOrArgChange: true },
  );
  return {
    /** The last answer; while `loading` it may be about the previous code and nothing may be saved by it. */
    data: query.data,
    loading: query.isFetching || settled !== code,
    error: query.isError
      ? adminApiErrorMessage(query.error, 'Не вдалося перевірити, чи є такий клієнт.')
      : null,
    retry: () => void query.refetch(),
  };
}
