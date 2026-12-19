import { useAddCustomerNoteMutation } from '@admin/counterparties/data-access';
import { useRequestId } from '@admin/shared/api-client';
import { useState } from 'react';

import { customerError } from '../../errors/customer-error';

/** Limit of a note's text, as BreviERP keeps it. */
export const customerNoteMaxLength = 4000;

/**
 * «Додати нотатку» (правка 19.12): the text, its problem and one requestId per attempt, kept while
 * the person retries the same text and renewed after a success.
 */
export function useCustomerNoteAdd(customerPublicId: string) {
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [add, state] = useAddCustomerNoteMutation();
  const requestId = useRequestId();
  const empty = text.trim() === '';

  async function submit() {
    if (empty || state.isLoading) return;
    const intent = { customerId: customerPublicId, text: text.trim() };
    setError(null);
    try {
      await add({ ...intent, requestId: requestId.forPayload(intent) }).unwrap();
      requestId.renew();
      setText('');
    } catch (failure) {
      setError(customerError(failure));
    }
  }

  return { text, setText, error, saving: state.isLoading, canSave: !empty, submit };
}
