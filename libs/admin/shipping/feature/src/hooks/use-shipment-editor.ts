import { useGetCustomerNamesQuery } from '@admin/counterparties/data-access';
import { resolveLegalEntity } from '@admin/counterparties/model';
import { useSavedNotice } from '@admin/references/ui';
import { adminApiErrorMessage, useRequestId } from '@admin/shared/api-client';
import {
  useCreateShipmentMutation,
  useDeleteShipmentMutation,
  useUpdateShipmentMutation,
} from '@admin/shipping/data-access';
import {
  emptyShipmentForm,
  kyivToday,
  shipmentFormErrors,
  shipmentFormOf,
} from '@admin/shipping/model';
import { useState } from 'react';

import type { DeliveryAddress, Shipment, ShipmentForm } from '@admin/shipping/model';

/** The client's address a shipment's copy matches, so «Редагувати» starts with it chosen. */
function matchingAddress(shipment: Shipment, addresses: DeliveryAddress[]): string {
  const copy = shipment.address;
  return (
    addresses.find(
      (x) =>
        x.title === copy.title &&
        x.recipientName === copy.recipientName &&
        x.recipientPhone === copy.recipientPhone,
    )?.id ?? ''
  );
}

/**
 * State and actions of the shipment drawer (SHP-001 R-03, R-04): a new waybill starts editable with the default
 * address and today; an existing one read-only until «Редагувати». Every mutation has a pending lock; «Додати ТТН»
 * keeps its `requestId` while the same values are retried.
 */
export function useShipmentEditor(
  customerId: string,
  opened: Shipment | null,
  addresses: DeliveryAddress[],
  onDone: () => void,
) {
  const today = kyivToday();
  // After «Додати» the panel keeps editing the created record, so another save never adds a second one.
  const [shipment, setShipment] = useState(opened);
  const { notice, showNotice } = useSavedNotice();
  const [editing, setEditing] = useState(shipment === null);
  const [values, setValues] = useState<ShipmentForm>(() =>
    shipment
      ? shipmentFormOf(shipment, matchingAddress(shipment, addresses))
      : emptyShipmentForm(addresses.find((x) => x.isDefault)?.id ?? '', today),
  );
  const names = useGetCustomerNamesQuery(customerId);
  const legalEntities = names.currentData?.legalEntities ?? [];
  const [touched, setTouched] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const requestId = useRequestId();
  const [create, created] = useCreateShipmentMutation();
  const [update, updated] = useUpdateShipmentMutation();
  const [remove, removed] = useDeleteShipmentMutation();
  const saving = created.isLoading || updated.isLoading || removed.isLoading;
  const errors = touched ? shipmentFormErrors(values, today) : {};

  async function run(action: () => Promise<unknown>, fallback: string) {
    setMessage(null);
    try {
      await action();
    } catch (error) {
      setMessage(adminApiErrorMessage(error, fallback));
    }
  }

  async function save() {
    setTouched(true);
    if (saving || Object.keys(shipmentFormErrors(values, today)).length > 0) return;
    const form = {
      ...values,
      legalEntityId: resolveLegalEntity(values.legalEntityId, legalEntities),
    };
    await run(async () => {
      if (shipment) {
        setShipment(await update({ customerId, id: shipment.id, form }).unwrap());
      } else {
        const id = requestId.forPayload(form);
        setShipment(await create({ customerId, form, requestId: id }).unwrap());
        requestId.renew();
      }
      showNotice('Відправку збережено.');
    }, 'Не вдалося зберегти відправку.');
  }

  return {
    today,
    editing,
    values,
    errors,
    message,
    notice,
    shipment,
    saving,
    legalEntities,
    enableEditing: () => setEditing(true),
    change: (patch: Partial<ShipmentForm>) => setValues((current) => ({ ...current, ...patch })),
    save,
    remove: () =>
      shipment && !saving
        ? run(async () => {
            await remove({ customerId, id: shipment.id }).unwrap();
            onDone();
          }, 'Не вдалося видалити відправку.')
        : Promise.resolve(),
  };
}
