import { Autocomplete, TextField } from '@mui/material';

import type { DealCustomerOption } from '@admin/deals/model';

interface Props {
  value: DealCustomerOption | null;
  /** The KeepinCRM name of an imported deal without a client of «Клієнти». */
  unlinkedName: string | null;
  options: readonly DealCustomerOption[];
  required: boolean;
  error?: string;
  disabled: boolean;
  onSearch: (text: string) => void;
  onChange: (customer: DealCustomerOption | null) => void;
}

function hint(required: boolean, unlinkedName: string | null): string {
  if (unlinkedName)
    return `У KeepinCRM: «${unlinkedName}». Оберіть клієнта з «Контрагентів», щоб зв’язати.`;
  return required ? 'Активний клієнт з «Контрагентів»' : 'Необов’язково';
}

/** The client of a deal: an active client of «Клієнти», searched from two letters. */
export function DealCustomerField(props: Props) {
  const { value, unlinkedName, options, required, error, disabled, onSearch, onChange } = props;
  return (
    <Autocomplete
      options={options as DealCustomerOption[]}
      value={value}
      disabled={disabled}
      getOptionLabel={(option) => option.name}
      isOptionEqualToValue={(option, other) => option.publicId === other.publicId}
      filterOptions={(items) => items}
      noOptionsText="Почніть вводити назву клієнта"
      onInputChange={(_event, text, reason) => {
        if (reason === 'input') onSearch(text);
      }}
      onChange={(_event, customer) => onChange(customer)}
      renderInput={(params) => (
        <TextField
          {...params}
          label="Клієнт"
          required={required}
          error={Boolean(error)}
          helperText={error ?? hint(required, unlinkedName)}
        />
      )}
    />
  );
}
