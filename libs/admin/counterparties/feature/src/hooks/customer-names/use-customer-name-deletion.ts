import {
  useDeleteCustomerAliasMutation,
  useDeleteLegalEntityMutation,
} from '@admin/counterparties/data-access';
import { adminApiErrorMessage, useRequestId } from '@admin/shared/api-client';
import { useState } from 'react';

import type { CustomerDetail } from '@admin/counterparties/model';

export interface CustomerNameToDelete {
  readonly kind: 'legalEntity' | 'alias';
  readonly id: string;
  readonly name: string;
}

/** «Видалити» a legal entity or another name of a client, after the confirmation (CP-004). */
export function useCustomerNameDeletion(customer: CustomerDetail) {
  const [target, setTarget] = useState<CustomerNameToDelete | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [removeEntity, entityState] = useDeleteLegalEntityMutation();
  const [removeAlias, aliasState] = useDeleteCustomerAliasMutation();
  const requestId = useRequestId();
  const pending = entityState.isLoading || aliasState.isLoading;

  function ask(next: CustomerNameToDelete | null) {
    setError(null);
    setTarget(next);
  }

  async function confirm() {
    if (!target || pending) return;
    const intent = { customerId: customer.publicId, revision: customer.revision };
    const attempt = requestId.forPayload({ ...intent, kind: target.kind, id: target.id });
    setError(null);
    try {
      if (target.kind === 'legalEntity')
        await removeEntity({ ...intent, legalEntityId: target.id, requestId: attempt }).unwrap();
      else await removeAlias({ ...intent, aliasId: target.id, requestId: attempt }).unwrap();
      requestId.renew();
      setTarget(null);
    } catch (failure) {
      setError(adminApiErrorMessage(failure, 'Не вдалося видалити запис.'));
    }
  }

  return { target, ask, close: () => ask(null), error, pending, confirm };
}

export type CustomerNameDeletion = ReturnType<typeof useCustomerNameDeletion>;
