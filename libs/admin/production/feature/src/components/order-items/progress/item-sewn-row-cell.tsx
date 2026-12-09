import { useGetProductionItemWorkQuery } from '@admin/production/data-access';
import { ItemSewnCell } from '@admin/production/ui';

import type { ProductionItem, ProductionOrder } from '@admin/production/model';

/** «Пошито» of one row of the order table; the request is shared with the «Робота» tab and the facts strip. */
export function ItemSewnRowCell({ order, item }: { order: ProductionOrder; item: ProductionItem }) {
  const { data } = useGetProductionItemWorkQuery({ orderId: order.id, itemId: item.id });
  return (
    <ItemSewnCell
      progress={data ? { sewn: data.sewn, cut: data.cut, quantity: data.quantity } : null}
    />
  );
}
