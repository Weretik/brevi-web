import { useAssignLeadOwnerMutation, useGetLeadManagersQuery } from '@admin/leads/data-access';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useRef, useState } from 'react';

import type { LeadPerson, LeadSummary } from '@admin/leads/model';

type OwnedLead = Pick<LeadSummary, 'id' | 'company' | 'owner' | 'version'>;

/**
 * «Менеджер» in the table and the card: the managers to choose from and the change of the owner. One change at a time;
 * a refusal (another manager took the lead first, a manager may not give a lead away) shows the server's words and the
 * list reloads with the real owner.
 */
export function useLeadOwner(notify: (message: string) => void) {
  const managers = useGetLeadManagersQuery();
  const [assign] = useAssignLeadOwnerMutation();
  const [busyId, setBusyId] = useState<number | null>(null);
  const pending = useRef(false);

  async function change(lead: OwnedLead, ownerUserId: number | null) {
    if (pending.current || (lead.owner?.userId ?? null) === ownerUserId) return;
    pending.current = true;
    setBusyId(lead.id);
    try {
      const saved = await assign({ id: lead.id, ownerUserId, version: lead.version }).unwrap();
      notify(
        saved.owner
          ? `${lead.company}: веде ${saved.owner.name}`
          : `${lead.company}: тепер вільний`,
      );
    } catch (error) {
      notify(adminApiErrorMessage(error, 'Не вдалося змінити менеджера.'));
    } finally {
      pending.current = false;
      setBusyId(null);
    }
  }

  return {
    managers: (managers.data ?? []) as readonly LeadPerson[],
    busyId,
    change: (lead: OwnedLead, ownerUserId: number | null) => void change(lead, ownerUserId),
  };
}

export type LeadOwner = ReturnType<typeof useLeadOwner>;
