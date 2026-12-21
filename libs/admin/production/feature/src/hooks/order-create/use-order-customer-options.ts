import { useListCustomersQuery } from '@admin/counterparties/data-access';
import { useDeferredValue, useState } from 'react';

import type { ProductionOrderCustomer } from '@admin/production/model';

/** Active counterparty cards for the «Клієнт» field of a new production task. */
export function useOrderCustomerOptions() {
  const [search, setSearch] = useState('');
  const deferred = useDeferredValue(search.trim());
  const query = useListCustomersQuery(
    { search: deferred, active: true, page: 1, pageSize: 20 },
    { skip: deferred.length < 2 },
  );
  const options: ProductionOrderCustomer[] =
    query.data?.rows.map((row) => ({ publicId: row.publicId, name: row.displayName })) ?? [];
  return { options, loading: query.isFetching, search: setSearch };
}
