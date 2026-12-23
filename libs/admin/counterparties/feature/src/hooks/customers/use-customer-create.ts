import {
  useCreateCustomerMutation,
  useReviseCustomerMutation,
} from '@admin/counterparties/data-access';
import { customerDraft, customerErrors } from '@admin/counterparties/model';
import { useSavedNotice } from '@admin/references/ui';
import { isAdminApiError, useRequestId } from '@admin/shared/api-client';
import { useState } from 'react';

import { customerError } from '../../errors/customer-error';

import type { CustomerDetail, CustomerDraft } from '@admin/counterparties/model';

/**
 * Draft, checks and save of a new client in the «Контрагенти → Клієнти» side panel. The panel stays
 * open after a save and edits the created client, so a second press never adds another one.
 */
export function useCustomerCreate(onSaved: (message: string) => void) {
  const [created, setCreated] = useState<CustomerDetail | null>(null);
  const { notice, showNotice } = useSavedNotice();
  const [revise, reviseState] = useReviseCustomerMutation();
  const [create, state] = useCreateCustomerMutation();
  const [draft, setDraft] = useState<CustomerDraft>(() => customerDraft());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [duplicates, setDuplicates] = useState('');
  const [error, setError] = useState<string | null>(null);
  const requestId = useRequestId();

  const add = () => create({ draft, requestId: requestId.forPayload(draft) }).unwrap();
  const update = ({ publicId: customerId, revision }: CustomerDetail) => {
    const intent = { customerId, revision, draft };
    return revise({ ...intent, requestId: requestId.forPayload(intent) }).unwrap();
  };

  async function save() {
    const found = customerErrors(draft);
    setErrors(found);
    if (Object.keys(found).length) return;
    setError(null);
    try {
      const saved = created ? await update(created) : await add();
      requestId.renew();
      setCreated(saved);
      setDraft(customerDraft(saved));
      const text = `Клієнта «${saved.displayName}» ${created ? 'збережено' : 'створено'}.`;
      showNotice(text);
      onSaved(text);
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
    notice,
    created,
    unchanged: created !== null && JSON.stringify(draft) === JSON.stringify(customerDraft(created)),
    saving: state.isLoading || reviseState.isLoading,
    duplicates,
    checkDuplicates: () => setDuplicates(draft.taxIdentity.trim() || draft.displayName.trim()),
    save,
  };
}
