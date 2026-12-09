import { useRecordLeadCallMutation } from '@admin/leads/data-access';
import { emptyLeadCallForm, validateLeadCallForm } from '@admin/leads/model';
import { adminApiErrorMessage, useRequestId } from '@admin/shared/api-client';
import { useState } from 'react';

import type { LeadCallFormValues, LeadCallResult, LeadDetail } from '@admin/leads/model';

interface FormState {
  leadId: number | null;
  values: LeadCallFormValues;
  showErrors: boolean;
  error: string | null;
}

const blank = (leadId: number | null): FormState => ({
  leadId,
  values: emptyLeadCallForm,
  showErrors: false,
  error: null,
});

/**
 * «Записати дзвінок» of the lead card. One `requestId` per attempt on one lead: a repeated press records the call
 * once; a success or changed values start a new one.
 */
export function useLeadCall(
  lead: LeadDetail | undefined,
  results: readonly LeadCallResult[],
  notify: (message: string) => void,
) {
  const [form, setForm] = useState<FormState>(blank(null));
  const [record, recording] = useRecordLeadCallMutation();
  const requestId = useRequestId();
  const leadId = lead?.id ?? null;
  const current = form.leadId === leadId ? form : blank(leadId);
  const now = new Date();
  const errors = validateLeadCallForm(current.values, results, now);

  async function submit() {
    if (!lead || recording.isLoading) return;
    if (Object.keys(errors).length) {
      setForm({ ...current, showErrors: true });
      return;
    }
    try {
      await record({
        id: lead.id,
        version: lead.version,
        values: current.values,
        requestId: requestId.forPayload({ leadId: lead.id, values: current.values }),
      }).unwrap();
      requestId.renew();
      setForm(blank(lead.id));
      notify(`Збережено: ${lead.company}`);
    } catch (error) {
      setForm({ ...current, error: adminApiErrorMessage(error, 'Не вдалося зберегти дзвінок.') });
    }
  }

  return {
    values: current.values,
    errors,
    showErrors: current.showErrors,
    error: current.error,
    saving: recording.isLoading,
    now,
    change: (values: LeadCallFormValues) =>
      setForm({ leadId, values, showErrors: current.showErrors, error: null }),
    submit,
  };
}

export type LeadCall = ReturnType<typeof useLeadCall>;
