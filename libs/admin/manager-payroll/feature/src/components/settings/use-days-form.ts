import { useSetManagerPayrollDaysMutation } from '@admin/manager-payroll/data-access';
import { daysFormOf, daysInputOf, validateDaysForm } from '@admin/manager-payroll/model';
import { useSavedNotice } from '@admin/references/ui';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useState } from 'react';

import type { PayrollMonth } from '@admin/manager-payroll/model';

/** «Робочі дні» of the month (R-03): saved as a whole; the same days again change nothing. */
export function useDaysForm(month: PayrollMonth) {
  const [form, setForm] = useState(() => daysFormOf(month));
  const [showErrors, setShowErrors] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [setDays, state] = useSetManagerPayrollDaysMutation();
  const { notice, showNotice } = useSavedNotice();
  const errors = validateDaysForm(form, month);

  async function submit() {
    setShowErrors(true);
    setError(null);
    if (errors) return;
    try {
      await setDays({ month: month.month, input: daysInputOf(form, month) }).unwrap();
      showNotice('Робочі дні збережено.');
    } catch (cause) {
      setError(adminApiErrorMessage(cause, 'Не вдалося зберегти дні. Спробуйте ще раз.'));
    }
  }

  return {
    form,
    errors: showErrors ? errors : null,
    error,
    saving: state.isLoading,
    notice,
    setWorkDays: (workDays: string) => setForm({ ...form, workDays }),
    setWorked: (userId: number, days: string) =>
      setForm({ ...form, worked: { ...form.worked, [userId]: days } }),
    submit,
  };
}
