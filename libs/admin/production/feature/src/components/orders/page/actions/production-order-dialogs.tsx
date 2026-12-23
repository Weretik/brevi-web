import { formatDay } from '@admin/production/model';
import { ProductionCancelDialog, ProductionConfirmDialog } from '@admin/production/ui';

import { ProductionStageDialog } from './production-stage-dialog';

import type { useProductionOrderFiles } from '../../../../hooks/files/use-production-order-files';
import type { useProductionOrderActions } from '../../../../hooks/order-editor/use-production-order-actions';
import type { useProductionItemCard } from '../../../../hooks/order-items/use-production-item-card';
import type { useProductionItemTracking } from '../../../../hooks/tracking/use-production-item-tracking';
import type { useProductionOrderStatus } from '../../../../hooks/tracking/use-production-order-status';
import type { ProductionOrder } from '@admin/production/model';

/** The confirmations of the order page: a stage, unsaved changes, cancelling a shipment or the order, deletions. */
export function ProductionOrderDialogs({
  order,
  card,
  tracking,
  status,
  files,
  actions,
}: {
  order: ProductionOrder;
  card: ReturnType<typeof useProductionItemCard>;
  tracking: ReturnType<typeof useProductionItemTracking>;
  status: ReturnType<typeof useProductionOrderStatus>;
  files: ReturnType<typeof useProductionOrderFiles>;
  actions: ReturnType<typeof useProductionOrderActions>;
}) {
  return (
    <>
      <ProductionStageDialog
        pending={card.pending}
        busy={tracking.busy}
        onClose={card.cancelStage}
        onConfirm={(item, stages) => {
          card.cancelStage();
          void tracking.changeStages(item, stages);
        }}
      />
      <ProductionConfirmDialog
        open={card.unsaved.asking}
        title="Не зберігати зміни?"
        text="У відкритій формі є незбережені зміни. Якщо піти далі, вони зникнуть."
        cancelLabel="Залишитись"
        confirmLabel="Не зберігати"
        danger
        busy={false}
        onClose={card.unsaved.stay}
        onConfirm={card.unsaved.discard}
      />
      <ProductionConfirmDialog
        open={tracking.shipmentToCancel !== null}
        title="Скасувати відвантаження?"
        text={
          tracking.shipmentToCancel
            ? `${formatDay(tracking.shipmentToCancel.shippedOn)} · ${tracking.shipmentToCancel.quantity} шт. знову рахуватимуться невідвантаженими.`
            : ''
        }
        cancelLabel="Залишити"
        confirmLabel="Скасувати відвантаження"
        danger
        busy={tracking.busy}
        onClose={tracking.keepShipment}
        onConfirm={() => void tracking.confirmCancel()}
      />
      <ProductionCancelDialog
        open={status.cancelling}
        number={order.number}
        reason={status.reason}
        error={status.reasonError}
        busy={status.busy}
        onChange={status.changeReason}
        onClose={status.closeCancel}
        onConfirm={() => void status.confirmCancel()}
      />
      <ProductionConfirmDialog
        open={files.deleting !== null}
        title="Видалити файл?"
        text={`Файл «${files.deleting?.name ?? ''}» зникне із завдання.`}
        confirmLabel="Видалити"
        danger
        busy={files.removing}
        onClose={files.cancelDelete}
        onConfirm={() => void files.confirmDelete()}
      />
      <ProductionConfirmDialog
        open={actions.confirmingDelete}
        title="Видалити завдання?"
        text={`Завдання № ${order.number} зникне зі списку. КП залишиться.`}
        confirmLabel="Видалити"
        danger
        busy={actions.deleting}
        onClose={actions.cancelDelete}
        onConfirm={() => void actions.confirmDelete()}
      />
    </>
  );
}
