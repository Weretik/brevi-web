import { formatDay, hoursInput, parseHours } from '@admin/production/model';
import { Alert, Button, Popover, Stack, TextField, Typography } from '@mui/material';
import { useState } from 'react';

import type { TimesheetCell } from './timesheet-month-row';

interface Props {
  cell: TimesheetCell;
  busy: boolean;
  error: string | null;
  onSave: (minutes: number) => void;
  onClose: () => void;
}

/** Marks or corrects one date of one worker: «8» and «0» save at once, other hours are typed. */
export function TimesheetMarkPopover({ cell, busy, error, onSave, onClose }: Props) {
  const [value, setValue] = useState(cell.mark ? hoursInput(cell.mark.minutes) : '');
  const minutes = parseHours(value);
  const invalid = value.trim() !== '' && minutes === null;

  return (
    <Popover
      open
      anchorEl={cell.anchor}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      transformOrigin={{ vertical: 'top', horizontal: 'center' }}
    >
      <Stack
        component="form"
        sx={{ p: 2, gap: 1.5, width: 260 }}
        onSubmit={(event) => {
          event.preventDefault();
          if (minutes !== null) onSave(minutes);
        }}
      >
        <Typography variant="subtitle2">
          {cell.row.name} · {formatDay(cell.date)}
        </Typography>
        <Stack direction="row" sx={{ gap: 1 }}>
          <Button variant="outlined" disabled={busy} onClick={() => onSave(480)}>
            8 год
          </Button>
          <Button variant="outlined" disabled={busy} onClick={() => onSave(0)}>
            Відсутня (0)
          </Button>
        </Stack>
        <TextField
          size="small"
          label="Інші години"
          value={value}
          disabled={busy}
          error={invalid}
          helperText={invalid ? 'Від 0 до 24, крок 0,25' : undefined}
          onChange={(event) => setValue(event.target.value)}
          slotProps={{ htmlInput: { inputMode: 'decimal' } }}
        />
        {error && <Alert severity="error">{error}</Alert>}
        <Button type="submit" variant="contained" disabled={busy || minutes === null}>
          {busy ? 'Зберігаємо…' : 'Зберегти'}
        </Button>
      </Stack>
    </Popover>
  );
}
