import { useSetCustomerOpeningBalanceMutation } from '@admin/accounting/data-access';
import {
  createOpeningBalanceFormValues,
  openingBalanceBody,
  openingBalanceErrors,
} from '@admin/accounting/model';
import { useSavedNotice } from '@admin/references/ui';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useState } from 'react';

import type {
  CustomerOpeningBalance,
  CustomerOpeningBalanceFormValues,
} from '@admin/accounting/model';

/**
 * «Початковий борг» of one client (REC-001): what the client owed on the start date, typed by the
 * director. An empty amount removes it. Sends the version the card showed or
 * the last save returned.
 */
export function useCustomerOpeningBalance(opened: CustomerOpeningBalance) {
  const [balance, setBalance] = useState(opened);
  const { notice, showNotice } = useSavedNotice();
  const [values, setValues] = useState(() => createOpeningBalanceFormValues(balance));
  const [errors, setErrors] = useState<ReturnType<typeof openingBalanceErrors>>({});
  const [error, setError] = useState<string | null>(null);
  const [save, saveState] = useSetCustomerOpeningBalanceMutation();
  const initial = createOpeningBalanceFormValues(balance);

  function change(field: keyof CustomerOpeningBalanceFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function submit() {
    const found = openingBalanceErrors(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    setError(null);
    try {
      const body = openingBalanceBody(values, balance.version);
      const saved = await save({ customerId: balance.customerId, body }).unwrap();
      setBalance(saved);
      setValues(createOpeningBalanceFormValues(saved));
      showNotice('Початковий борг збережено.');
    } catch (failure) {
      setError(adminApiErrorMessage(failure, 'Не вдалося зберегти борг. Спробуйте ще раз.'));
    }
  }

  return {
    balance,
    values,
    errors,
    error,
    notice,
    changed: values.amount !== initial.amount || values.comment !== initial.comment,
    saving: saveState.isLoading,
    change,
    submit,
  };
}
