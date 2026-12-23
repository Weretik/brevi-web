import { useGetCustomerNamesQuery } from '@admin/counterparties/data-access';
import { resolveLegalEntity } from '@admin/counterparties/model';
import {
  useCreateDealMutation,
  useEditDealMutation,
  useGetDealOptionsQuery,
  useGetDealQuery,
} from '@admin/deals/data-access';
import {
  dealFormFromDetail,
  dealInputFromForm,
  emptyDealForm,
  validateDealForm,
} from '@admin/deals/model';
import { useSavedNotice } from '@admin/references/ui';
import { adminApiErrorMessage, useRequestId } from '@admin/shared/api-client';
import { useState } from 'react';

import { useDealCustomers } from './use-deal-customers';

import type { DealCustomerOption, DealDetail, DealFormValues } from '@admin/deals/model';

/** What the drawer opens: a deal by id, or a new one (with the client of the card it came from). */
export type DealDrawerTarget =
  | { kind: 'deal'; id: string; title?: string; justCreated?: boolean }
  | { kind: 'new'; customer?: DealCustomerOption | null };

const failed = 'Не вдалося зберегти угоду. Спробуйте ще раз.';

/**
 * One deal in the side panel (DEAL-002): read, «Редагувати» and «Зберегти», or «Нова угода». A new
 * deal keeps its `requestId` while the same values are retried; an edit sends the card's version.
 */
export function useDealEditor(target: DealDrawerTarget, onCreated: (deal: DealDetail) => void) {
  const creating = target.kind === 'new';
  const [editing, setEditing] = useState(creating);
  const [values, setValues] = useState<DealFormValues>(() =>
    emptyDealForm(creating ? (target.customer ?? null) : null),
  );
  const { notice, showNotice } = useSavedNotice(
    target.kind === 'deal' && target.justCreated ? 'Угоду створено.' : undefined,
  );
  const [showErrors, setShowErrors] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const card = useGetDealQuery(target.kind === 'deal' ? target.id : '', { skip: creating });
  // Loaded with the card, so «Редагувати» opens with the employees known (правка 27).
  const options = useGetDealOptionsQuery();
  const customers = useDealCustomers(editing);
  const customerId = values.customer?.publicId ?? '';
  const names = useGetCustomerNamesQuery(customerId, { skip: !editing || !customerId });
  const legalEntities = names.currentData?.legalEntities ?? [];
  const [createDeal, createState] = useCreateDealMutation();
  const [editDeal, editState] = useEditDealMutation();
  const requestId = useRequestId();

  const deal = card.currentData ?? null;
  // A deal with a client keeps one; an imported deal whose client was never found may stay so.
  const customerRequired = creating || Boolean(deal?.customerId);
  const errors = validateDealForm(values, customerRequired);

  async function submit() {
    setShowErrors(true);
    setError(null);
    if (Object.keys(errors).length > 0) return;
    const legalEntityId = resolveLegalEntity(values.legalEntityId, legalEntities);
    const input = dealInputFromForm({ ...values, legalEntityId });
    try {
      if (creating) {
        const saved = await createDeal({ input, requestId: requestId.forPayload(input) }).unwrap();
        requestId.renew();
        onCreated(saved);
      } else if (deal) {
        await editDeal({ id: deal.id, version: deal.version, input }).unwrap();
        setEditing(false);
        showNotice('Угоду збережено.');
      }
    } catch (cause) {
      setError(adminApiErrorMessage(cause, failed));
    }
  }

  return {
    creating,
    editing,
    deal,
    loading: card.isFetching && !deal,
    loadError: card.isError
      ? adminApiErrorMessage(card.error, 'Не вдалося завантажити угоду.')
      : null,
    reload: card.refetch,
    values,
    errors: showErrors ? errors : {},
    error,
    notice,
    saving: createState.isLoading || editState.isLoading,
    customerRequired,
    names: options.data ?? { responsibles: [], funnelNames: [], stageNames: [] },
    customers: customers.options,
    searchCustomers: customers.search,
    legalEntities,
    change: setValues,
    edit: () => {
      if (!deal) return;
      setValues(dealFormFromDetail(deal, options.data?.responsibles));
      setShowErrors(false);
      setError(null);
      setEditing(true);
    },
    cancelEdit: () => setEditing(false),
    submit,
  };
}

export type DealEditor = ReturnType<typeof useDealEditor>;
