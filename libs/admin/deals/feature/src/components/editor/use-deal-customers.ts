import { useListCustomersQuery } from '@admin/counterparties/data-access';
import { useDeferredValue, useState } from 'react';

import type { DealCustomerOption } from '@admin/deals/model';

/** Active clients of «Клієнти» a deal can belong to; the search starts from two letters. */
export function useDealCustomers(enabled: boolean) {
  const [search, setSearch] = useState('');
  const deferred = useDeferredValue(search.trim());
  const query = useListCustomersQuery(
    { search: deferred, active: true, page: 1, pageSize: 20 },
    { skip: !enabled || deferred.length < 2 },
  );
  const options: DealCustomerOption[] =
    query.data?.rows.map((row) => ({ publicId: row.publicId, name: row.displayName })) ?? [];
  return { options, search: setSearch };
}
