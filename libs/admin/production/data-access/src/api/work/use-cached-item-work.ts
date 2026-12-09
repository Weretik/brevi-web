import { shallowEqual, useSelector } from 'react-redux';

import { productionWorkApi } from './production-work.api';

import type { ProductionItemWorkCard } from '@admin/production/model';

const select = productionWorkApi.endpoints.getProductionItemWork.select;
type ApiState = Parameters<ReturnType<typeof select>>[0];

/**
 * «Пошито» of the items of an order from the RTK Query cache, without a request of its own: the rows of
 * the order table ask for their item (one request per item, shared with the «Робота» tab), and the facts
 * strip adds up what has arrived. An item that is not loaded, or that the person cannot read, is null.
 */
export function useCachedItemWork(
  orderId: number,
  itemIds: readonly number[],
): (ProductionItemWorkCard | null)[] {
  return useSelector(
    (state: ApiState) =>
      itemIds.map((itemId) => select({ orderId, itemId })(state)?.data ?? null),
    shallowEqual,
  );
}
