import {
  useCreateManagerPayoutMutation,
  useGetManagerPayoutOptionsQuery,
} from '@admin/manager-payroll/data-access';
import {
  kyivToday,
  payoutFormOf,
  payoutInputOf,
  validatePayoutForm,
} from '@admin/manager-payroll/model';
import { useSavedNotice } from '@admin/references/ui';
import { adminApiErrorMessage, useRequestId } from '@admin/shared/api-client';
import { useState } from 'react';

import type { ManagerSalary, PayoutForm } from '@admin/manager-payroll/model';

/**
 * «Виплатити» (R-06): sends the sum the person sees; when the calculation has changed, the server
 * refuses, the month refreshes and the person confirms the new sum. A retry keeps its `requestId`.
 */
export function usePayoutForm(month: string, salary: ManagerSalary) {
  const today = kyivToday();
  const paid = salary.payout !== null;
  const options = useGetManagerPayoutOptionsQuery(undefined, { skip: paid });
  const data = options.data ?? null;
  const [typed, setTyped] = useState<Partial<PayoutForm>>({});
  const [showErrors, setShowErrors] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createPayout, state] = useCreateManagerPayoutMutation();
  const { notice, showNotice } = useSavedNotice();
  const requestId = useRequestId();
  const form = { ...payoutFormOf(data, today), ...typed };
  const errors = data && validatePayoutForm(form, data, today);

  async function submit() {
    setShowErrors(true);
    setError(null);
    if (!data || errors || paid) return;
    const input = payoutInputOf(form, salary);
    try {
      await createPayout({ month, input, requestId: requestId.forPayload(input) }).unwrap();
      requestId.renew();
      showNotice('Виплату збережено.');
    } catch (cause) {
      setError(adminApiErrorMessage(cause, 'Не вдалося зберегти виплату. Спробуйте ще раз.'));
    }
  }

  return {
    paid,
    today,
    options: data,
    loading: options.isFetching && !data,
    form,
    errors: (showErrors && errors) || {},
    error:
      error ??
      (options.isError
        ? adminApiErrorMessage(options.error, 'Не вдалося завантажити рахунки й категорії.')
        : null),
    saving: state.isLoading,
    notice,
    change: (patch: Partial<PayoutForm>) => setTyped({ ...typed, ...patch }),
    submit,
  };
}

export type PayoutEditor = ReturnType<typeof usePayoutForm>;
