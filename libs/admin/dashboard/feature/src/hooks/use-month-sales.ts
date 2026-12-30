import { useGetMonthSalesQuery } from '@admin/deals/data-access';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useMemo, useState } from 'react';

import { monthSalesView } from '../model/desk-views/month-sales-view';

import type { ManagerFilter } from '../model/desk-views/month-sales-view';

/** «Продажі за місяць»: the chosen month (the current one first) and the manager filter. */
export function useMonthSales(currentMonth: string) {
  const [month, setMonth] = useState(currentMonth);
  const [filter, setFilter] = useState<ManagerFilter>('all');
  const query = useGetMonthSalesQuery(month);
  // While another month loads, the last one stays, dimmed, so the block does not jump.
  const data = query.data ?? null;
  const view = useMemo(() => (data ? monthSalesView(data, filter) : null), [data, filter]);

  return {
    month,
    filter,
    view,
    withoutPrepayment: filter === 'all' ? (data?.withoutPrepayment ?? 0) : 0,
    loading: query.isFetching,
    error: query.isError
      ? adminApiErrorMessage(query.error, 'Не вдалося завантажити продажі.')
      : null,
    reload: () => void query.refetch(),
    setMonth,
    setFilter,
  };
}

export type MonthSalesState = ReturnType<typeof useMonthSales>;
