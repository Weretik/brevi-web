import { useSavedNotice } from '@admin/references/ui';
import { adminApiErrorMessage, useRequestId } from '@admin/shared/api-client';
import { useIssueFabricToItemMutation } from '@admin/warehouse/data-access';
import {
  createItemIssueValues,
  createPlanTransferValues,
  hasItemIssueErrors,
  issueShortages,
  itemIssueBody,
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
 * «Фактична витрата»: rows checked on the form, then one package spent at once. The operation id is
 * kept while the values stay the same, so a lost answer is replayed by the server instead of
 * spending the fabric twice. `fromPlan` starts with the rows of the plan not written off yet. After a
 * save the panel stays open with a fresh row and no metres.
 */
export function useItemIssue(
  card: ItemFabric,
  fabrics: readonly FabricStockFabric[],
  onSaved: (message: string) => void,
  fromPlan = false,
) {
  const [values, setValues] = useState(() =>
    (fromPlan ? createPlanTransferValues : createItemIssueValues)(card, fabrics, kyivToday()),
  );
  const [errors, setErrors] = useState<ItemIssueErrors>({ line: {} });
  const { notice, showNotice } = useSavedNotice();
  const [message, setMessage] = useState<string | null>(null);
  const operationId = useRequestId();
  const [issue, state] = useIssueFabricToItemMutation();

  function change(next: ItemIssueFormValues) {
    setValues(next);
    setErrors({ line: {} });
  }

  const shortages = issueShortages(values, fabrics);

  async function submit() {
    if (state.isLoading || shortages.length > 0) return;
    const validation = validateItemIssue(values, fabrics, card.quantity);
    setErrors(validation);
    if (hasItemIssueErrors(validation)) return;
    const body = itemIssueBody(values, card, fabrics, operationId.forPayload(values));
    if (!body) return;
    setMessage(null);
    try {
      const saved = await issue({ orderId: card.orderId, itemId: card.itemId, body }).unwrap();
      operationId.renew();
      setValues(createItemIssueValues(saved, fabrics, kyivToday()));
      const text = 'Фактичну витрату записано. Залишки оновлено.';
      showNotice(text);
      onSaved(text);
    } catch (error) {
      setMessage(adminApiErrorMessage(error, 'Не вдалося записати витрату.'));
    }
  }

  return {
    values,
    errors,
    message,
    notice,
    /** Pairs the metres exceed: «Списати» is off while there are any. */
    shortages,
    saving: state.isLoading,
    change,
    submit: () => void submit(),
  };
}
