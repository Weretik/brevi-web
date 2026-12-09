import { Autocomplete, TextField } from '@mui/material';
import { useState } from 'react';

import {
  sewingModelLabel,
  useSewingModelOptions,
} from '../../hooks/passports/use-sewing-model-options';

import type { SewingModelOption } from '../../hooks/passports/use-sewing-model-options';

interface Props {
  label: string;
  value: SewingModelOption | null;
  disabled?: boolean;
  onChange: (model: SewingModelOption | null) => void;
}

/** Sewing model picker: type an ID or a name, the server searches (CAT-020 R-06). */
export function SewingModelPicker({ label, value, disabled = false, onChange }: Props) {
  const [search, setSearch] = useState('');
  const { options, loading } = useSewingModelOptions(search);
  return (
    <Autocomplete
      size="small"
      options={
        value && !options.some((item) => item.id === value.id) ? [value, ...options] : options
      }
      value={value}
      disabled={disabled}
      loading={loading}
      filterOptions={(items) => items}
      getOptionLabel={sewingModelLabel}
      isOptionEqualToValue={(option, chosen) => option.id === chosen.id}
      onInputChange={(_, text, reason) => {
        if (reason === 'input') setSearch(text);
      }}
      onChange={(_, model) => onChange(model)}
      noOptionsText="Моделей не знайдено"
      loadingText="Шукаємо…"
      renderInput={(params) => (
        <TextField {...params} label={label} placeholder="ID моделі або назва" />
      )}
      sx={{ minWidth: 0, flex: 1 }}
    />
  );
}
