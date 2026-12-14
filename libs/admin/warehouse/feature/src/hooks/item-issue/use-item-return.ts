import { adminApiErrorMessage, useRequestId } from '@admin/shared/api-client';
import { useReturnItemFabricMutation } from '@admin/warehouse/data-access';
import {
  createItemReturnValues,
  itemReturnBody,
  kyivToday,
  validateItemReturn,
} from '@admin/warehouse/model';
import { useState } from 'react';

import type { ItemFabric, ItemReturnErrors, ItemReturnFormValues } from '@admin/warehouse/model';

/**
 * «Повернення на склад» of unused fabric. The operation id stays while the values stay the same, so a
 * lost answer is replayed by the server instead of returning the metres twice.
 */
export function useItemReturn(card: ItemFabric, onSaved: (message: string) => void) {
  const [values, setValues] = useState(() => createItemReturnValues(card.pairs, kyivToday()));
  const [errors, setErrors] = useState<ItemReturnErrors>({});
  const [message, setMessage] = useState<string | null>(null);
  const operationId = useRequestId();
  const [returnFabric, state] = useReturnItemFabricMutation();

  async function submit() {
    if (state.isLoading) return;
    const validation = validateItemReturn(values, card.pairs);
    setErrors(validation);
    const body = itemReturnBody(values, card.pairs, operationId.forPayload(values));
    if (!body) return;
    setMessage(null);
    try {
      await returnFabric({ orderId: card.orderId, itemId: card.itemId, body }).unwrap();
      operationId.renew();
      onSaved('Тканину повернено на склад.');
    } catch (error) {
      setMessage(adminApiErrorMessage(error, 'Не вдалося повернути тканину.'));
    }
  }

  return {
    values,
    errors,
    message,
    saving: state.isLoading,
    change: (next: ItemReturnFormValues) => {
      setValues(next);
      setErrors({});
    },
    submit,
  };
}
