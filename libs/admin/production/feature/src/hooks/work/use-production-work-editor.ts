import { useCreateProductionWorkMutation } from '@admin/production/data-access';
import {
  createProductionWorkValues,
  overPlanPiecesText,
  parseWorkTarget,
  productionWorkBody,
  todayIso,
  validateProductionWork,
  workCloseRefusal,
  workLeft,
  workTarget,
} from '@admin/production/model';
import { useSavedNotice } from '@admin/references/ui';
import { adminApiErrorMessage, useRequestId } from '@admin/shared/api-client';
import { useState } from 'react';

import type {
  ProductionWorkErrors,
  ProductionWorkFormValues,
  WorkChoices,
  WorkItemChoice,
} from '@admin/production/model';

/**
 * «Додати роботу» for a fixed item (from the order card) or any item of a «Нове» order (from the log). A save
 * keeps the panel open and empties the pieces, so a second press records nothing twice.
 */
export function useProductionWorkEditor(
  choices: WorkChoices,
  fixedItem: WorkItemChoice | null,
  onSaved: (message: string) => void,
) {
  const today = todayIso();
  const [values, setValues] = useState(() =>
    createProductionWorkValues(
      today,
      fixedItem ? workTarget(fixedItem.orderId, fixedItem.itemId) : '',
    ),
  );
  const [errors, setErrors] = useState<ProductionWorkErrors>({});
  const { notice, showNotice } = useSavedNotice();
  const [message, setMessage] = useState<string | null>(null);
  const [create, state] = useCreateProductionWorkMutation();
  const requestId = useRequestId();
  const item =
    fixedItem ??
    choices.items.find((x) => workTarget(x.orderId, x.itemId) === values.target) ??
    null;
  const left = item ? workLeft(item, values.kind) : null;

  function change(next: ProductionWorkFormValues) {
    setValues(next);
    setErrors({});
    setMessage(null);
  }

  /** Closes unless the typed pieces exceed what is left: they must be corrected or marked first. */
  function close(onClose: () => void) {
    const refusal = workCloseRefusal(values, left);
    if (refusal) setMessage(refusal);
    else onClose();
  }

  async function save() {
    if (state.isLoading) return;
    const validation = validateProductionWork(values, today, left);
    setErrors(validation);
    const target = parseWorkTarget(values.target);
    if (Object.keys(validation).length || !target) return;
    setMessage(null);
    try {
      const saved = await create({
        ...target,
        body: { ...productionWorkBody(values), requestId: requestId.forPayload(values) },
      }).unwrap();
      requestId.renew();
      setValues({
        ...createProductionWorkValues(today, values.target),
        employeeId: values.employeeId,
        kind: values.kind,
        workDate: values.workDate,
      });
      const over = overPlanPiecesText(saved);
      const text = `${saved.modelName}: пошито ${saved.sewn} з ${saved.quantity}, покроєно ${saved.cut}${over ? `, понад завдання: ${over}` : '.'}`;
      showNotice(`Роботу збережено. ${text}`);
      onSaved(text);
    } catch (error) {
      setMessage(adminApiErrorMessage(error, 'Не вдалося зберегти роботу.'));
    }
  }

  return {
    values,
    errors,
    message,
    notice,
    left,
    today,
    saving: state.isLoading,
    change,
    save,
    close,
  };
}
