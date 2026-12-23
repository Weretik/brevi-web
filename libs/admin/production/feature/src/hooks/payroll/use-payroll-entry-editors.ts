import {
  useCreatePayrollAdjustmentMutation,
  useCreatePayrollPaymentMutation,
} from '@admin/production/data-access';
import {
  createPayrollAdjustmentValues,
  createPayrollPaymentValues,
  payrollAdjustmentBody,
  payrollPaymentBody,
  todayIso,
  validatePayrollAdjustment,
  validatePayrollPayment,
} from '@admin/production/model';
import { useSavedNotice } from '@admin/references/ui';
import { adminApiErrorMessage, useRequestId } from '@admin/shared/api-client';
import { useState } from 'react';

import type {
  PayrollAdjustmentErrors,
  PayrollAdjustmentFormValues,
  PayrollPaymentErrors,
  PayrollPaymentFormValues,
} from '@admin/production/model';

/** «Додати виплату» of a month; a save keeps the panel open with an empty form for the next one. */
export function usePayrollPaymentEditor(month: string, onSaved: (message: string) => void) {
  const today = todayIso();
  const [values, setValues] = useState(() => createPayrollPaymentValues(today));
  const [errors, setErrors] = useState<PayrollPaymentErrors>({});
  const { notice, showNotice } = useSavedNotice();
  const [message, setMessage] = useState<string | null>(null);
  const [create, state] = useCreatePayrollPaymentMutation();
  const requestId = useRequestId();

  async function save() {
    if (state.isLoading) return;
    const validation = validatePayrollPayment(values, today);
    setErrors(validation);
    if (Object.keys(validation).length) return;
    setMessage(null);
    try {
      await create({
        month,
        body: { ...payrollPaymentBody(values), requestId: requestId.forPayload({ month, values }) },
      }).unwrap();
      requestId.renew();
      setValues(createPayrollPaymentValues(today));
      showNotice('Виплату додано.');
      onSaved('Виплату додано.');
    } catch (error) {
      setMessage(adminApiErrorMessage(error, 'Не вдалося додати виплату.'));
    }
  }

  return {
    today,
    values,
    errors,
    message,
    notice,
    saving: state.isLoading,
    save,
    change: (next: PayrollPaymentFormValues) => {
      setValues(next);
      setErrors({});
    },
  };
}

/** «Інше нарахування / утримання» of a month. */
export function usePayrollAdjustmentEditor(month: string, onSaved: (message: string) => void) {
  const [values, setValues] = useState(() => createPayrollAdjustmentValues());
  const [errors, setErrors] = useState<PayrollAdjustmentErrors>({});
  const { notice, showNotice } = useSavedNotice();
  const [message, setMessage] = useState<string | null>(null);
  const [create, state] = useCreatePayrollAdjustmentMutation();
  const requestId = useRequestId();

  async function save() {
    if (state.isLoading) return;
    const validation = validatePayrollAdjustment(values);
    setErrors(validation);
    if (Object.keys(validation).length) return;
    setMessage(null);
    try {
      await create({
        month,
        body: {
          ...payrollAdjustmentBody(values),
          requestId: requestId.forPayload({ month, values }),
        },
      }).unwrap();
      requestId.renew();
      const text = values.sign === 'deduction' ? 'Утримання додано.' : 'Нарахування додано.';
      setValues(createPayrollAdjustmentValues());
      showNotice(text);
      onSaved(text);
    } catch (error) {
      setMessage(adminApiErrorMessage(error, 'Не вдалося зберегти запис.'));
    }
  }

  return {
    values,
    errors,
    message,
    notice,
    saving: state.isLoading,
    save,
    change: (next: PayrollAdjustmentFormValues) => {
      setValues(next);
      setErrors({});
    },
  };
}
