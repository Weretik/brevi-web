import { useSaveCustomerAliasMutation } from '@admin/counterparties/data-access';
import { customerAliasError } from '@admin/counterparties/model';
import { adminApiErrorMessage, useRequestId } from '@admin/shared/api-client';
import { useState } from 'react';

import type { CustomerAlias, CustomerDetail } from '@admin/counterparties/model';

/** The panel of a new (`alias` null) or an existing other name of a client (CP-004). */
export function useCustomerAliasEditor(
  customer: CustomerDetail,
  alias: CustomerAlias | null,
  onSaved: () => void,
) {
  const [name, setName] = useState(alias?.name ?? '');
  const [nameError, setNameError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saveAlias, state] = useSaveCustomerAliasMutation();
  const requestId = useRequestId();

  function change(next: string) {
    setName(next);
    setNameError(null);
  }

  async function save() {
    if (state.isLoading) return;
    const problem = customerAliasError(name);
    setNameError(problem);
    if (problem) return;
    const intent = {
      customerId: customer.publicId,
      revision: customer.revision,
      name: name.trim(),
      ...(alias ? { aliasId: alias.id } : {}),
    };
    setError(null);
    try {
      await saveAlias({ ...intent, requestId: requestId.forPayload(intent) }).unwrap();
      requestId.renew();
      onSaved();
    } catch (failure) {
      setError(adminApiErrorMessage(failure, 'Не вдалося зберегти назву.'));
    }
  }

  return {
    name,
    change,
    nameError,
    error,
    dirty: name !== (alias?.name ?? ''),
    saving: state.isLoading,
    save,
  };
}
