import { useListLeadsQuery } from '@admin/leads/data-access';
import { useDeferredValue, useState } from 'react';

import type { TaskLeadOption } from '@admin/tasks/model';

/** Leads a task can be about (правка 74); the search starts from two letters. */
export function useTaskLeads(enabled: boolean) {
  const [search, setSearch] = useState('');
  const deferred = useDeferredValue(search.trim());
  const query = useListLeadsQuery(
    { search: deferred, scope: 'All', source: null, category: null, page: 1, pageSize: 20 },
    { skip: !enabled || deferred.length < 2 },
  );
  const options: TaskLeadOption[] =
    query.data?.items.map((lead) => ({ id: lead.id, company: lead.company })) ?? [];
  return { options, search: setSearch };
}
