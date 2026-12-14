import { MenuItem, TextField } from '@mui/material';

import type { DealResponsibleOption } from '@admin/deals/model';

interface Props {
  value: number | null;
  /** The KeepinCRM name of an imported deal that matched no employee; kept while none is chosen. */
  unlinkedName: string | null;
  options: readonly DealResponsibleOption[];
  /** The saved name of the chosen employee, shown when the employee is no longer in the list. */
  savedName: string | null;
  disabled: boolean;
  onChange: (value: number | null) => void;
}

const none = '';

/** «Відповідальний»: an active manager or admin of Brevi (DEAL-003 D3), not typed text. */
export function DealResponsibleField(props: Props) {
  const { value, unlinkedName, options, savedName, disabled, onChange } = props;
  const missing = value !== null && !options.some((item) => item.id === value);
  return (
    <TextField
      select
      label="Відповідальний"
      value={value === null ? none : String(value)}
      disabled={disabled}
      helperText={
        value === null && unlinkedName
          ? `З KeepinCRM: «${unlinkedName}». Оберіть співробітника, щоб прив’язати.`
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
      {missing && <MenuItem value={String(value)}>{savedName ?? `Користувач #${value}`}</MenuItem>}
    </TextField>
  );
}
