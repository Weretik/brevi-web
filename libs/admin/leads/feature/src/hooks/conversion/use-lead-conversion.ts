import { useConvertLeadMutation } from '@admin/leads/data-access';
import {
  chosenClient,
  emptyLeadConversionForm,
  leadConversionErrors,
  newClientRefusal,
  toLeadConversion,
} from '@admin/leads/model';
import { adminApiErrorMessage, useRequestId } from '@admin/shared/api-client';
import { useState } from 'react';

import { useLeadClientMatches } from './use-lead-client-matches';

import type { LeadConversionForm, LeadDetail } from '@admin/leads/model';

interface WindowState {
  leadId: number;
  form: LeadConversionForm;
  showErrors: boolean;
  error: string | null;
}

/**
 * «Перетворити на клієнта» of the lead card (LEAD-003). One `requestId` per attempt: a repeated press or a retry
 * after a lost answer returns the same client; a success or other values start a new one.
 */
export function useLeadConversion(lead: LeadDetail | undefined, notify: (message: string) => void) {
  const [state, setState] = useState<WindowState | null>(null);
  const [convert, converting] = useConvertLeadMutation();
  const requestId = useRequestId();
  const current = lead && !lead.isConverted && state?.leadId === lead.id ? state : null;
  const form = current?.form ?? emptyLeadConversionForm;
  const matches = useLeadClientMatches(current?.leadId ?? null, form.taxCode);
  const errors = matches.data ? leadConversionErrors(form, matches.data) : {};
  const ready = Boolean(matches.data) && !matches.loading && !matches.error;

  async function submit() {
    if (!lead || !current || !matches.data || !ready || converting.isLoading) return;
    if (Object.keys(errors).length) {
      setState({ ...current, showErrors: true });
      return;
    }
    const conversion = toLeadConversion(form, matches.data);
    const attempt = { id: lead.id, version: lead.version, conversion };
    setState({ ...current, error: null });
    try {
      const saved = await convert({
        ...attempt,
        requestId: requestId.forPayload(attempt),
      }).unwrap();
      requestId.renew();
      setState(null);
      notify(`${saved.company}: тепер клієнт`);
    } catch (error) {
      setState({
        ...current,
        error: adminApiErrorMessage(error, 'Не вдалося перетворити ліда на клієнта.'),
      });
    }
  }

  return {
    isOpen: current !== null,
    open: () =>
      lead &&
      setState({ leadId: lead.id, form: emptyLeadConversionForm, showErrors: false, error: null }),
    close: () => setState(null),
    form,
    choice: matches.data ? chosenClient(form, matches.data) : null,
    newRefusal: matches.data ? newClientRefusal(matches.data) : null,
    matches,
    errors: current?.showErrors ? errors : {},
    error: current?.error ?? null,
    saving: converting.isLoading,
    ready,
    change: (patch: Partial<LeadConversionForm>) =>
      current && setState({ ...current, form: { ...form, ...patch }, error: null }),
    submit,
  };
}

export type LeadConversionWindow = ReturnType<typeof useLeadConversion>;
