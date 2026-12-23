import { useSaveLegalEntityMutation } from '@admin/counterparties/data-access';
import {
  cleanLegalEntityDraft,
  legalEntityDraft,
  legalEntityErrors,
} from '@admin/counterparties/model';
import { useSavedNotice } from '@admin/references/ui';
import { adminApiErrorMessage, useRequestId } from '@admin/shared/api-client';
import { useState } from 'react';

import type { CustomerDetail, LegalEntity, LegalEntityDraft } from '@admin/counterparties/model';

/**
 * The panel of a new (`value` null) or an existing legal entity: draft, checks and save (CP-004). It
 * stays open after a save: a new entity is then found in the reloaded `entities` and edited.
 */
export function useLegalEntityEditor(
  customer: CustomerDetail,
  value: LegalEntity | null,
  entities: readonly LegalEntity[],
) {
  const [baseline, setBaseline] = useState(() => legalEntityDraft(value, !entities.length));
  const [savedRevision, setSavedRevision] = useState(0);
  const entity =
    value ?? (savedRevision ? entities.find((item) => item.name === baseline.name) : null) ?? null;
  const { notice, showNotice } = useSavedNotice();
  const [draft, setDraft] = useState(baseline);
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
      revision: Math.max(customer.revision, savedRevision),
      draft: cleanLegalEntityDraft(draft),
      ...(entity ? { legalEntityId: entity.id } : {}),
    };
    setError(null);
    try {
      const answer = await saveEntity({
        ...intent,
        requestId: requestId.forPayload(intent),
      }).unwrap();
      requestId.renew();
      setDraft(intent.draft);
      setBaseline(intent.draft);
      setSavedRevision(answer.revision);
      showNotice('Юрособу збережено.');
    } catch (failure) {
      setError(adminApiErrorMessage(failure, 'Не вдалося зберегти юрособу.'));
    }
  }

  return {
    draft,
    change,
    errors,
    error,
    notice,
    dirty: JSON.stringify(draft) !== JSON.stringify(baseline),
    /** The new entity is saved, but its id has not come back yet. */
    settling: savedRevision > 0 && entity === null,
    primaryLocked: baseline.isPrimary,
    saving: state.isLoading,
    save,
  };
}
