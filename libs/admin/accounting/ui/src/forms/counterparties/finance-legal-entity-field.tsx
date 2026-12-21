import { LegalEntitySelect } from '@admin/counterparties/ui';

import type { FinanceLegalEntity, FinanceTransactionFormValues } from '@admin/accounting/model';
import type { LegalEntity } from '@admin/counterparties/model';

/** What «Юрособа» of a form offers: the entities of the picked client and the saved one. */
export interface FinanceLegalEntityOptions {
  entities: readonly LegalEntity[];
  saved: FinanceLegalEntity | null;
}

interface Props {
  values: Pick<FinanceTransactionFormValues, 'counterparty' | 'legalEntityId' | 'oneoff'>;
  options: FinanceLegalEntityOptions;
  size?: 'small' | 'medium';
  onChange: (field: 'legalEntityId', value: string | null) => void;
}

/** «Юрособа» of an operation or a statement line, only when it is with a client (CP-004 R-06). */
export function FinanceLegalEntityField({ values, options, size, onChange }: Props) {
  if (values.oneoff || values.counterparty?.kind !== 'Client') return null;
  return (
    <LegalEntitySelect
      entities={options.entities}
      saved={options.saved}
      choice={values.legalEntityId}
      size={size}
      onChange={(id) => onChange('legalEntityId', id)}
    />
  );
}
