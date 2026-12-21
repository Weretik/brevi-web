import { useSaveLegalEntityMutation } from '@admin/counterparties/data-access';
import {
  cleanLegalEntityDraft,
  legalEntityDraft,
  legalEntityErrors,
} from '@admin/counterparties/model';
import { adminApiErrorMessage, useRequestId } from '@admin/shared/api-client';
import { useState } from 'react';

import type { CustomerDetail, LegalEntity, LegalEntityDraft } from '@admin/counterparties/model';

/** The panel of a new (`entity` null) or an existing legal entity: draft, checks and save (CP-004). */
export function useLegalEntityEditor(
  customer: CustomerDetail,
  entity: LegalEntity | null,
  first: boolean,
  onSaved: () => void,
) {
  const [draft, setDraft] = useState(() => legalEntityDraft(entity, first));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [saveEntity, state] = useSaveLegalEntityMutation();
  const requestId = useRequestId();

  function change(next: LegalEntityDraft) {
    setDraft(next);
    setErrors({});
  }

  async function save() {
    if (state.isLoading) return;
    const found = legalEntityErrors(draft);
    setErrors(found);
    if (Object.keys(found).length) return;
    const intent = {
      customerId: customer.publicId,
      revision: customer.revision,
      draft: cleanLegalEntityDraft(draft),
      ...(entity ? { legalEntityId: entity.id } : {}),
    };
    setError(null);
    try {
      await saveEntity({ ...intent, requestId: requestId.forPayload(intent) }).unwrap();
      requestId.renew();
      onSaved();
    } catch (failure) {
      setError(adminApiErrorMessage(failure, 'Не вдалося зберегти юрособу.'));
    }
  }

  return {
    draft,
    change,
    errors,
    error,
    dirty: JSON.stringify(draft) !== JSON.stringify(legalEntityDraft(entity, first)),
    saving: state.isLoading,
    save,
  };
}
