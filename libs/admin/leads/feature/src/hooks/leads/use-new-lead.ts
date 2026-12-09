import { useCreateLeadMutation } from '@admin/leads/data-access';
import { emptyNewLeadForm, validateNewLeadForm } from '@admin/leads/model';
import { adminApiErrorMessage, useRequestId } from '@admin/shared/api-client';
import { useState } from 'react';

import type { LeadViewer, NewLeadFormValues } from '@admin/leads/model';

/**
 * «Додати ліда» in the side panel. A manager starts with «Взяти собі» on. One `requestId` per attempt: a retry of the
 * same values reuses it, changed values or a success renew it; a duplicate company shows the server's words.
 */
export function useNewLead(
  viewer: LeadViewer,
  notify: (message: string) => void,
  onCreated: (id: number) => void,
) {
  const [isOpen, setOpen] = useState(false);
  const [values, setValues] = useState<NewLeadFormValues>(emptyNewLeadForm(!viewer.isAdmin));
  const [showErrors, setShowErrors] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [create, creating] = useCreateLeadMutation();
  const requestId = useRequestId();
  const errors = validateNewLeadForm(values);

  async function submit() {
    if (creating.isLoading) return;
    if (Object.keys(errors).length) {
      setShowErrors(true);
      return;
    }
    setError(null);
    try {
      const lead = await create({ values, requestId: requestId.forPayload(values) }).unwrap();
      requestId.renew();
      setOpen(false);
      notify(`Додано: ${lead.company}`);
      onCreated(lead.id);
    } catch (failure) {
      setError(adminApiErrorMessage(failure, 'Не вдалося додати ліда.'));
    }
  }

  return {
    isOpen,
    open: () => {
      setValues(emptyNewLeadForm(!viewer.isAdmin));
      setShowErrors(false);
      setError(null);
      setOpen(true);
    },
    close: () => setOpen(false),
    values,
    errors,
    showErrors,
    error,
    saving: creating.isLoading,
    change: (next: NewLeadFormValues) => {
      setValues(next);
      setError(null);
    },
    submit,
  };
}

export type NewLead = ReturnType<typeof useNewLead>;
