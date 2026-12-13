import { Autocomplete, TextField } from '@mui/material';

interface Props {
  label: string;
  value: string;
  /** Names already used in deals; a new one may be typed too (DEAL-002 D5). */
  names: readonly string[];
  disabled: boolean;
  onChange: (value: string) => void;
}

/** A name field with the names in use as suggestions: responsible, funnel or stage. */
export function DealNameField({ label, value, names, disabled, onChange }: Props) {
  return (
    <Autocomplete
      freeSolo
      options={names as string[]}
      inputValue={value}
      disabled={disabled}
      onInputChange={(_event, text) => onChange(text)}
      renderInput={(params) => <TextField {...params} label={label} />}
    />
  );
}
