import { useSaveCustomerAliasMutation } from '@admin/counterparties/data-access';
import { customerAliasError } from '@admin/counterparties/model';
import { useSavedNotice } from '@admin/references/ui';
import { adminApiErrorMessage, useRequestId } from '@admin/shared/api-client';
import { useState } from 'react';

import type { CustomerAlias, CustomerDetail } from '@admin/counterparties/model';

/**
 * The panel of a new (`value` null) or an existing other name of a client (CP-004). It stays open
 * after a save: a new name is then found in the reloaded `aliases` and edited, never added twice.
 */
export function useCustomerAliasEditor(
  customer: CustomerDetail,
  value: CustomerAlias | null,
  aliases: readonly CustomerAlias[],
) {
  const [saved, setSaved] = useState<{ name: string; revision: number } | null>(null);
  const alias = value ?? aliases.find((item) => item.name === saved?.name) ?? null;
  const savedName = saved?.name ?? value?.name ?? '';
  const { notice, showNotice } = useSavedNotice();
  const [name, setName] = useState(savedName);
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
      revision: Math.max(customer.revision, saved?.revision ?? 0),
      name: name.trim(),
      ...(alias ? { aliasId: alias.id } : {}),
    };
    setError(null);
    try {
      const answer = await saveAlias({
        ...intent,
        requestId: requestId.forPayload(intent),
      }).unwrap();
      requestId.renew();
      setName(intent.name);
      setSaved({ name: intent.name, revision: answer.revision });
      showNotice('Назву збережено.');
    } catch (failure) {
      setError(adminApiErrorMessage(failure, 'Не вдалося зберегти назву.'));
    }
  }

  return {
    name,
    change,
    nameError,
    error,
    notice,
    dirty: name !== savedName,
    /** The new name is saved, but its id has not come back yet. */
    settling: saved !== null && alias === null,
    saving: state.isLoading,
    save,
  };
}
