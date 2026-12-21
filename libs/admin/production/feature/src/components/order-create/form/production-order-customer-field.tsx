import { Autocomplete, TextField } from '@mui/material';

import { useOrderCustomerOptions } from '../../../hooks/order-create/use-order-customer-options';

import type { ProductionOrderCustomer } from '@admin/production/model';

interface Props {
  value: ProductionOrderCustomer | null;
  error?: string;
  disabled: boolean;
  onChange: (customer: ProductionOrderCustomer | null) => void;
}

const HINT = 'Обраний клієнт буде записаний і в КП: КП прив’яжеться до цієї картки.';

/** «Клієнт» of a new task: only a counterparty card, never free text. */
export function ProductionOrderCustomerField({ value, error, disabled, onChange }: Props) {
  const { options, loading, search } = useOrderCustomerOptions();
  return (
    <Autocomplete
      value={value}
      options={
        value && !options.some((x) => x.publicId === value.publicId) ? [value, ...options] : options
      }
      loading={loading}
      disabled={disabled}
      getOptionLabel={(option) => option.name}
      isOptionEqualToValue={(option, picked) => option.publicId === picked.publicId}
      filterOptions={(x) => x}
      noOptionsText="Введіть щонайменше 2 літери назви, коду або телефону"
      onInputChange={(_, text, reason) => {
        if (reason === 'input') search(text);
      }}
      onChange={(_, picked) => onChange(picked)}
      renderInput={(params) => (
        <TextField
          {...params}
          label="Клієнт"
          required
          error={Boolean(error)}
          helperText={error ?? HINT}
        />
      )}
    />
  );
}
