import { useGetCustomerNamesQuery } from '@admin/counterparties/data-access';
import { resolveLegalEntity } from '@admin/counterparties/model';

import type {
  FinanceCounterpartyRef,
  FinanceLegalEntity,
  FinanceTransactionFormValues,
} from '@admin/accounting/model';
import type { FinanceLegalEntityOptions } from '@admin/accounting/ui';

type PartyValues = Pick<FinanceTransactionFormValues, 'counterparty' | 'legalEntityId'>;

/**
 * «Юрособа» of an operation or a statement line (CP-004 R-06): the entities of the picked client, the
 * saved one while the client stays the same, and the form as it is saved — with the client's only
 * entity when nobody has chosen.
 */
export function useFinanceLegalEntities(
  values: PartyValues,
  saved: {
    counterparty: FinanceCounterpartyRef | null;
    legalEntity: FinanceLegalEntity | null;
  } | null,
  enabled = true,
) {
  const clientId = values.counterparty?.kind === 'Client' ? values.counterparty.id : '';
  const names = useGetCustomerNamesQuery(clientId, { skip: !enabled || !clientId });
  const entities = names.currentData?.legalEntities ?? [];
  const sameClient = Boolean(clientId) && saved?.counterparty?.id === clientId;
  const options: FinanceLegalEntityOptions = {
    entities,
    saved: sameClient ? (saved?.legalEntity ?? null) : null,
  };
  return {
    options,
    withEntity: <Values extends PartyValues>(form: Values): Values => ({
      ...form,
      legalEntityId: resolveLegalEntity(form.legalEntityId, entities),
    }),
  };
}
