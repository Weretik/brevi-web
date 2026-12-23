import {
  useCancelProductionShipmentMutation,
  useConfirmProductionShipmentMutation,
  useCreateProductionShipmentMutation,
  useSetProductionItemStagesMutation,
} from '@admin/production/data-access';
import {
  createShipmentFormValues,
  shipmentBody,
  todayIso,
  validateShipment,
} from '@admin/production/model';
import { useSavedNotice } from '@admin/references/ui';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useState } from 'react';

import { latestOrder } from '../order-editor/latest-order';

import type {
  ProductionItem,
  ProductionOrder,
  ProductionShipment,
  ProductionShipmentErrors,
  ProductionShipmentFormValues,
  ProductionStage,
} from '@admin/production/model';

interface Shipping {
  item: ProductionItem;
  values: ProductionShipmentFormValues;
  /** An old shipment without its pieces: «Вказати кількість» fills it in place instead of a new one. */
  confirm: boolean;
}

/**
 * Етапи and «Відвантажити» of the items; the server answers with the whole card. After a shipment the
 * form stays open with the pieces left and an empty quantity, so a second press ships nothing.
 */
export function useProductionItemTracking(
  card: ProductionOrder | null,
  onMessage: (message: string, error?: boolean) => void,
) {
  const [answer, setAnswer] = useState<ProductionOrder | null>(null);
  const order = latestOrder(card, answer);
  const { notice, showNotice, clearNotice } = useSavedNotice();
  const [setStages, settingStages] = useSetProductionItemStagesMutation();
  const [createShipment, creating] = useCreateProductionShipmentMutation();
  const [confirmShipment, confirming] = useConfirmProductionShipmentMutation();
  const [cancelShipment, cancelling] = useCancelProductionShipmentMutation();
  const [shipping, setShipping] = useState<Shipping | null>(null);
  const [shipmentToCancel, setShipmentToCancel] = useState<ProductionShipment | null>(null);
  const [errors, setErrors] = useState<ProductionShipmentErrors>({});
  const [message, setMessage] = useState<string | null>(null);

  async function changeStages(item: ProductionItem, stages: ProductionStage[]) {
    if (!order) return;
    try {
      await setStages({
        id: order.id,
        itemId: item.id,
        version: order.version,
        stages,
      }).unwrap();
    } catch (error) {
      onMessage(adminApiErrorMessage(error, 'Не вдалося змінити етапи.'), true);
    }
  }

  function openShipping(item: ProductionItem) {
    setShipping({
      item,
      values: createShipmentFormValues(item.quantity - item.shippedQuantity, todayIso()),
      confirm: item.shipmentUnconfirmed,
    });
    setErrors({});
    setMessage(null);
    clearNotice();
  }

  async function ship() {
    if (!order || !shipping) return;
    const remaining = shipping.item.quantity - shipping.item.shippedQuantity;
    const found = validateShipment(shipping.values, remaining);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setMessage(null);
    try {
      const send = shipping.confirm ? confirmShipment : createShipment;
      const saved = await send({
        id: order.id,
        itemId: shipping.item.id,
        body: shipmentBody(shipping.values, order.version),
      }).unwrap();
      setAnswer(saved);
      setShipping({
        item: saved.items.find((x) => x.id === shipping.item.id) ?? shipping.item,
        values: { ...createShipmentFormValues(0, todayIso()), quantity: '' },
        confirm: false,
      });
      showNotice(shipping.confirm ? 'Кількість відвантаження вказано.' : 'Відвантаження записано.');
    } catch (error) {
      setMessage(adminApiErrorMessage(error, 'Не вдалося записати відвантаження.'));
    }
  }

  async function confirmCancel() {
    if (!order || !shipmentToCancel) return;
    try {
      const shipmentId = shipmentToCancel.id;
      await cancelShipment({ id: order.id, shipmentId, version: order.version }).unwrap();
      onMessage('Відвантаження скасовано.');
    } catch (error) {
      onMessage(adminApiErrorMessage(error, 'Не вдалося скасувати відвантаження.'), true);
    } finally {
      setShipmentToCancel(null);
    }
  }

  return {
    busy:
      settingStages.isLoading || creating.isLoading || confirming.isLoading || cancelling.isLoading,
    shipping,
    errors,
    message,
    notice,
    saving: creating.isLoading || confirming.isLoading,
    changeStages,
    openShipping,
    changeShipping: (values: ProductionShipmentFormValues) =>
      setShipping((current) => (current ? { ...current, values } : current)),
    closeShipping: () => setShipping(null),
    ship,
    shipmentToCancel,
    requestCancel: setShipmentToCancel,
    keepShipment: () => setShipmentToCancel(null),
    confirmCancel,
  };
}
