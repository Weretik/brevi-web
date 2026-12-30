import {
  useGetManagerPayrollRatesQuery,
  useSetManagerPayrollRatesMutation,
} from '@admin/manager-payroll/data-access';
import { ratesFormOf, ratesInputOf, validateRatesForm } from '@admin/manager-payroll/model';
import { useSavedNotice } from '@admin/references/ui';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useState } from 'react';

import type { PayrollMonth, RatesForm } from '@admin/manager-payroll/model';

/** «Ставки» (R-04): the percent and the fixed part from a month on, and the history of changes. */
export function useRatesForm(month: PayrollMonth) {
  const history = useGetManagerPayrollRatesQuery();
  const [form, setForm] = useState(() => ratesFormOf(month));
  const [showErrors, setShowErrors] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [setRates, state] = useSetManagerPayrollRatesMutation();
  const { notice, showNotice } = useSavedNotice();
  const errors = validateRatesForm(form);

  async function submit() {
    setShowErrors(true);
    setError(null);
    if (errors) return;
    try {
      await setRates(ratesInputOf(form)).unwrap();
      showNotice('Ставки збережено.');
    } catch (cause) {
      setError(adminApiErrorMessage(cause, 'Не вдалося зберегти ставки. Спробуйте ще раз.'));
    }
  }

  return {
    history: history.data ?? [],
    form,
    errors: (showErrors && errors) || {},
    error:
      error ??
      (history.isError
        ? adminApiErrorMessage(history.error, 'Не вдалося завантажити історію ставок.')
        : null),
    saving: state.isLoading,
    notice,
    change: (patch: Partial<RatesForm>) => setForm({ ...form, ...patch }),
    submit,
  };
}
