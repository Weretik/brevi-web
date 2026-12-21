import { MenuItem, TextField } from '@mui/material';

import type { CustomerResponsibleOption } from '@admin/counterparties/model';

interface Props {
  value: number | null;
  /** The saved name: an employee no longer in the list, or a KeepinCRM name that matched no one. */
  savedName: string | null;
  options: readonly CustomerResponsibleOption[];
  disabled?: boolean;
  onChange: (value: number | null) => void;
}

const none = '';

/** «Відповідальний менеджер» of a client: an active manager or admin of Brevi, not typed text (п.29). */
export function CustomerResponsibleField({ value, savedName, options, disabled, onChange }: Props) {
  const missing = value !== null && !options.some((item) => item.id === value);
  return (
    <TextField
      select
      label="Відповідальний менеджер"
      value={value === null ? none : String(value)}
      disabled={disabled}
      helperText={
        value === null && savedName
          ? `З KeepinCRM: «${savedName}». Оберіть співробітника, щоб прив’язати.`
          : undefined
      }
      onChange={(event) =>
        onChange(event.target.value === none ? null : Number(event.target.value))
      }
    >
      <MenuItem value={none}>Не обрано</MenuItem>
      {options.map((item) => (
        <MenuItem key={item.id} value={String(item.id)}>
          {item.name}
        </MenuItem>
      ))}
      {missing && (
        <MenuItem value={String(value)}>{savedName ?? `Співробітник #${value}`}</MenuItem>
      )}
    </TextField>
  );
}
