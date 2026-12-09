import { adminApiErrorMessage, useRequestId } from '@admin/shared/api-client';
import { useIssueFabricToItemMutation } from '@admin/warehouse/data-access';
import {
  createItemIssueValues,
  hasItemIssueErrors,
  issueShortages,
  itemIssueBody,
  itemIssuePreview,
  kyivToday,
  validateItemIssue,
} from '@admin/warehouse/model';
import { useState } from 'react';

import type {
  FabricStockFabric,
  ItemFabric,
  ItemIssueErrors,
  ItemIssueFormValues,
} from '@admin/warehouse/model';

/**
 * «Видача» by actual cutting in two steps: the form, then a check of plan and fact and the pairs
 * before and after; «Записати» sends one package. The operation id is kept while the values stay the
 * same, so a lost answer is replayed by the server instead of moving the stock twice.
 */
export function useItemIssue(
  card: ItemFabric,
  fabrics: readonly FabricStockFabric[],
  onSaved: (message: string) => void,
) {
  const [values, setValues] = useState(() => createItemIssueValues(card, fabrics, kyivToday()));
  const [errors, setErrors] = useState<ItemIssueErrors>({ line: {} });
  const [checking, setChecking] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const operationId = useRequestId();
  const [issue, state] = useIssueFabricToItemMutation();

  function change(next: ItemIssueFormValues) {
    setValues(next);
    setErrors({ line: {} });
  }

  function check() {
    const validation = validateItemIssue(values, card, fabrics);
    setErrors(validation);
    if (!hasItemIssueErrors(validation)) setChecking(true);
  }

  const shortages = issueShortages(values, fabrics);

  async function save() {
    if (state.isLoading || shortages.length > 0) return;
    const body = itemIssueBody(values, card, fabrics, operationId.forPayload(values));
    if (!body) {
      setChecking(false);
      return;
    }
    setMessage(null);
    try {
      await issue({ orderId: card.orderId, itemId: card.itemId, body }).unwrap();
      onSaved('Тканину видано. Залишки й бронь оновлено.');
    } catch (error) {
      setMessage(adminApiErrorMessage(error, 'Не вдалося видати тканину.'));
    }
  }

  return {
    values,
    errors,
    message,
    checking,
    /** Pairs the metres exceed: «Списати» is off while there are any. */
    shortages,
    preview: checking ? itemIssuePreview(values, card, fabrics) : null,
    saving: state.isLoading,
    change,
    back: () => setChecking(false),
    submit: () => (checking ? save() : check()),
  };
}
