import { useSavedNotice } from '@admin/references/ui';
import { adminApiErrorMessage, useRequestId } from '@admin/shared/api-client';
import { hasStockFormErrors } from '@admin/warehouse/model';
import { useState } from 'react';

import type { FabricStockOperationResult } from '@admin/warehouse/model';

interface Options<Values, Errors extends object, Body> {
  initial: () => Values;
  validate: (values: Values) => Errors;
  /** null when the form still lacks what the body needs (the pair left the stock). */
  body: (values: Values, operationId: string) => Body | null;
  send: (body: Body) => Promise<FabricStockOperationResult>;
  fallback: string;
  /** «Записано» of the panel, which stays open; a replayed operation says so instead. */
  savedText: string;
  /** The page gets the same message; `values` are the ones just saved, to reset the form from. */
  onSaved: (message: string, values: Values) => void;
}

/**
 * One stock form: an operation id kept across failed tries with the same values, so a lost answer
 * is replayed by the server instead of moving the stock twice; changed values or a saved operation
 * start a new id.
 */
export function useStockOperation<Values, Errors extends object, Body>({
  initial,
  validate,
  body,
  send,
  fallback,
  savedText,
  onSaved,
}: Options<Values, Errors, Body>) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Errors>({} as Errors);
  const { notice, showNotice } = useSavedNotice();
  const [message, setMessage] = useState<string | null>(null);
  const operationId = useRequestId();
  const [saving, setSaving] = useState(false);

  function change(next: Values) {
    setValues(next);
    setErrors({} as Errors);
  }

  async function save() {
    if (saving) return;
    const validation = validate(values);
    setErrors(validation);
    if (hasStockFormErrors(validation)) return;
    const request = body(values, operationId.forPayload(values));
    if (!request) return;
    setMessage(null);
    setSaving(true);
    try {
      const result = await send(request);
      operationId.renew();
      const text = operationMessage(result, savedText);
      showNotice(text);
      onSaved(text, values);
    } catch (error) {
      setMessage(adminApiErrorMessage(error, fallback));
    } finally {
      setSaving(false);
    }
  }

  return { values, errors, message, notice, saving, change, reset: setValues, save };
}

/** «Цю операцію вже записано» when the server replays a saved operation id. */
export const operationMessage = (result: FabricStockOperationResult, saved: string) =>
  result.replayed ? 'Цю операцію вже записано раніше: склад не змінився вдруге.' : saved;
