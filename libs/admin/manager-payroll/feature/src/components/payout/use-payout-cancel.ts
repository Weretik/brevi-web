import { useCancelManagerPayoutMutation } from '@admin/manager-payroll/data-access';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useState } from 'react';

/** «Скасувати виплату» (R-10): asked first; the month is counted live again after it. */
export function usePayoutCancel(payoutId: string | null) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cancelPayout, state] = useCancelManagerPayoutMutation();

  async function confirm() {
    if (!payoutId) return;
    setError(null);
    try {
      await cancelPayout(payoutId).unwrap();
      setOpen(false);
    } catch (cause) {
      setError(adminApiErrorMessage(cause, 'Не вдалося скасувати виплату. Спробуйте ще раз.'));
    }
  }

  return {
    open: open && payoutId !== null,
    busy: state.isLoading,
    error,
    start: () => {
      setError(null);
      setOpen(true);
    },
    close: () => setOpen(false),
    confirm,
  };
}

export type PayoutCancel = ReturnType<typeof usePayoutCancel>;
