import { availabilityAsks, availabilityRows } from '@admin/production/model';
import { useGetFabricAvailabilityQuery } from '@admin/warehouse/data-access';
import { useMemo } from 'react';

import { useDebouncedValue } from '../requests/use-debounced-value';

import type { FabricAvailabilityRow, FabricNeed } from '@admin/production/model';

/**
 * «Тканина на завдання»: the need of the added items next to what the stock can give. The stock is asked again a
 * moment after the manager stops typing, never on every key.
 */
export function useFabricAvailability(needs: readonly FabricNeed[]) {
  const asks = useDebouncedValue(useMemo(() => availabilityAsks(needs), [needs]).join('\n'));
  const pairs = useGetFabricAvailabilityQuery(asks ? asks.split('\n') : [], { skip: !asks });
  const answered = pairs.data && pairs.data.length === needs.length ? pairs.data : null;
  // An answer for other asks is not shown against the new needs.
  const current = answered && availabilityAsks(needs).join('\n') === asks ? answered : null;
  return {
    rows: availabilityRows(needs, current),
    loading: pairs.isLoading || pairs.isFetching,
    failed: Boolean(pairs.error),
  } satisfies { rows: FabricAvailabilityRow[]; loading: boolean; failed: boolean };
}
