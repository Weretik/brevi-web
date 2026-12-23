import {
  useGetReceivablesPolicyQuery,
  useSetReceivablesStartDateMutation,
} from '@admin/accounting/data-access';
import { useSavedNotice } from '@admin/references/ui';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useState } from 'react';

/**
 * «Дата початку обліку боргів» (REC-001): one date for every client, changed by the director.
 * Sends the version the panel read; a change by someone else meanwhile comes back as an error.
 */
export function useReceivablesStartDate() {
  const { notice, showNotice } = useSavedNotice();
  const policy = useGetReceivablesPolicyQuery();
  const [date, setDate] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [save, saveState] = useSetReceivablesStartDateMutation();
  const value = date ?? policy.data?.startDate ?? '';

  async function submit() {
    if (!policy.data) return;
    setError(null);
    try {
      await save({ startDate: value || null, version: policy.data.version }).unwrap();
      showNotice('Дату збережено.');
    } catch (failure) {
      setError(adminApiErrorMessage(failure, 'Не вдалося зберегти дату. Спробуйте ще раз.'));
    }
  }

  return {
    policy: policy.data,
    loadFailed: Boolean(policy.error),
    value,
    changed: policy.data !== undefined && (value || null) !== policy.data.startDate,
    error,
    notice,
    saving: saveState.isLoading,
    setDate,
    submit,
  };
}
