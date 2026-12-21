import { useCreateCustomerMutation } from '@admin/counterparties/data-access';
import { customerDraft, customerErrors } from '@admin/counterparties/model';
import { isAdminApiError, useRequestId } from '@admin/shared/api-client';
import { useState } from 'react';

import { customerError } from '../../errors/customer-error';

import type { CustomerDetail, CustomerDraft } from '@admin/counterparties/model';

/** Draft, checks and save of a new client in the «Контрагенти → Клієнти» side panel. */
export function useCustomerCreate(onCreated: (customer: CustomerDetail) => void) {
  const [create, state] = useCreateCustomerMutation();
  const [draft, setDraft] = useState<CustomerDraft>(() => customerDraft());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [duplicates, setDuplicates] = useState('');
  const [error, setError] = useState<string | null>(null);
  const requestId = useRequestId();

  async function save() {
    const found = customerErrors(draft);
    setErrors(found);
    if (Object.keys(found).length) return;
    setError(null);
    try {
      onCreated(await create({ draft, requestId: requestId.forPayload(draft) }).unwrap());
    } catch (failure) {
      // A taken ЄДРПОУ names the card that has it (CP-004 R-03); the other refusals stay general.
      const taken = isAdminApiError(failure) && failure.code === 'Conflict';
      setError(taken ? failure.message : customerError(failure));
    }
  }

  return {
    draft,
    setDraft,
    errors,
    error,
    saving: state.isLoading,
    duplicates,
    checkDuplicates: () => setDuplicates(draft.taxIdentity.trim() || draft.displayName.trim()),
    save,
  };
}
