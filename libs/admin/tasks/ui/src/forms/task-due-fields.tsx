import { Stack, TextField } from '@mui/material';

import type { OwnTaskFormValues } from '@admin/tasks/model';

interface Props {
  values: Pick<OwnTaskFormValues, 'dueDate' | 'dueTime'>;
  error: string | undefined;
  disabled: boolean;
  onChange: (patch: Partial<Pick<OwnTaskFormValues, 'dueDate' | 'dueTime'>>) => void;
}

/** The due date and time of a task: the whole form of «Перенести», a part of the others. */
export function TaskDueFields({ values, error, disabled, onChange }: Props) {
  return (
    <Stack direction="row" sx={{ gap: 1.5 }}>
      <TextField
        label="Дата"
        type="date"
        required
        fullWidth
        value={values.dueDate}
        disabled={disabled}
        error={Boolean(error)}
        helperText={error}
        slotProps={{ inputLabel: { shrink: true } }}
        onChange={(event) => onChange({ dueDate: event.target.value })}
      />
      <TextField
        label="Час"
        type="time"
        required
        value={values.dueTime}
        disabled={disabled}
        error={Boolean(error)}
        slotProps={{ inputLabel: { shrink: true } }}
        sx={{ width: 140, flex: 'none' }}
        onChange={(event) => onChange({ dueTime: event.target.value })}
      />
    </Stack>
  );
}
