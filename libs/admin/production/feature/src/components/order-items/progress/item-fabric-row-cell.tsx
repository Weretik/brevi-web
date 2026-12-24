import { itemFabricSummary } from '@admin/production/model';
import { ItemFabricCell } from '@admin/production/ui';
import { useGetItemFabricQuery } from '@admin/warehouse/data-access';
import { fabricLayerLabels } from '@admin/warehouse/model';

import type { ProductionItem, ProductionOrder } from '@admin/production/model';

/**
 * «Тканина план/факт» of one row: the plan of the item and the metres used for it, from the fabric card of
 * the «Тканина» tab (no order-wide endpoint exists, so the request is one per item and is shared with the tab).
 */
export function ItemFabricRowCell({
  order,
  item,
}: {
  order: ProductionOrder;
  item: ProductionItem;
}) {
  const { data } = useGetItemFabricQuery({ orderId: order.id, itemId: item.id, scope: 'orders' });
  return (
    <ItemFabricCell
      summary={itemFabricSummary(data, item.plannedFabricMeters)}
      layerLabels={fabricLayerLabels}
    />
  );
}
