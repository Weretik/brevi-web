import { financeTransactionLimits } from '@admin/accounting/model';
import { FormControlLabel, Switch, TextField } from '@mui/material';

import { FinanceCounterpartyPicker } from '../counterparties/finance-counterparty-picker';
import { FinanceLegalEntityField } from '../counterparties/finance-legal-entity-field';

import type { FinanceCounterpartyPickerProps } from '../counterparties/finance-counterparty-picker';
import type { FinanceLegalEntityOptions } from '../counterparties/finance-legal-entity-field';
import type {
  FinanceTransactionField,
  FinanceTransactionFieldErrors,
  FinanceTransactionFormValues,
} from '@admin/accounting/model';

export type FinanceCounterpartySearch = Omit<
  FinanceCounterpartyPickerProps,
  'value' | 'onChange' | 'error'
>;

type PartyField = Extract<
  FinanceTransactionField,
  'counterparty' | 'legalEntityId' | 'oneoff' | 'oneoffName'
>;

/** A changed field with its value: serves the forms of an operation and of a statement line. */
type PartyChange = {
  [Field in PartyField]: [field: Field, value: FinanceTransactionFormValues[Field]];
}[PartyField];

interface Props {
  values: Pick<FinanceTransactionFormValues, PartyField>;
  errors: Pick<FinanceTransactionFieldErrors, PartyField>;
  search: FinanceCounterpartySearch;
  legalEntities: FinanceLegalEntityOptions;
  onChange: (...change: PartyChange) => void;
}

/** Who an operation is with: a counterparty from the lists (a client with its legal entity) or a one-off name. */
export function FinanceCounterpartyFields({
  values,
  errors,
  search,
  legalEntities,
  onChange,
}: Props) {
  return (
    <>
      <FormControlLabel
        control={
          <Switch
            checked={values.oneoff}
            onChange={(event) => onChange('oneoff', event.target.checked)}
          />
        }
        label="Разовий контрагент — лише назва для цієї операції"
      />
      {values.oneoff ? (
        <TextField
          label="Назва разового контрагента"
          value={values.oneoffName}
          onChange={(event) => onChange('oneoffName', event.target.value)}
          error={Boolean(errors.oneoffName)}
          helperText={errors.oneoffName ?? 'Його можна зробити постійним у «Контрагенти → Разові».'}
          slotProps={{ htmlInput: { maxLength: financeTransactionLimits.oneoffName } }}
          fullWidth
        />
      ) : (
        <FinanceCounterpartyPicker
          {...search}
          value={values.counterparty}
          error={errors.counterparty}
          onChange={(choice) => onChange('counterparty', choice)}
        />
      )}
      <FinanceLegalEntityField values={values} options={legalEntities} onChange={onChange} />
    </>
  );
}
