import { ProductionItemEditor } from './production-item-editor';
import { ProductionShipmentEditor } from '../../tracking/production-shipment-editor';

import type { useProductionOrderEditor } from '../../../hooks/order-editor/use-production-order-editor';
import type { useProductionItemCard } from '../../../hooks/order-items/use-production-item-card';
import type { useProductionItemTracking } from '../../../hooks/tracking/use-production-item-tracking';
import type { ProductionOrder } from '@admin/production/model';

interface Props {
  order: ProductionOrder;
  card: ReturnType<typeof useProductionItemCard>;
  editor: ReturnType<typeof useProductionOrderEditor>;
  tracking: ReturnType<typeof useProductionItemTracking>;
}

/** The open form of the item under its stage bar: a shipment, or the item itself instead of the tabs. */
export function ProductionItemForms({ order, card, editor, tracking }: Props) {
  const { editing } = editor;
  const { shipping } = tracking;
  return (
    <>
      {card.shipping && shipping && (
        <ProductionShipmentEditor
          item={shipping.item}
          values={shipping.values}
          confirm={shipping.confirm}
          errors={tracking.errors}
          message={tracking.message}
          notice={tracking.notice}
          saving={tracking.saving}
          onChange={tracking.changeShipping}
          onClose={tracking.closeShipping}
          onSubmit={() => void tracking.ship()}
        />
      )}
      {card.editing && editing?.kind === 'item' && (
        <ProductionItemEditor
          item={editing.item}
          values={editing.values}
          errors={editor.itemErrors}
          withRate={order.permissions.seesSewingRate}
          message={editor.message}
          notice={editor.notice}
          saving={editor.saving}
          onChange={editor.changeItem}
          onClose={editor.close}
          onSubmit={() => void editor.save()}
        />
      )}
    </>
  );
}
