import { ownTaskTitleMaxLength } from '@admin/leads/model';
import { Box, Button, TextField } from '@mui/material';

import type { OwnTaskFormErrors, OwnTaskFormValues } from '@admin/leads/model';

interface Props {
  values: OwnTaskFormValues;
  errors: OwnTaskFormErrors;
  showErrors: boolean;
  saving: boolean;
  onChange: (values: OwnTaskFormValues) => void;
  onSubmit: () => void;
}

/** «Мої нагадування собі»: what to do, the day (today by default) and «Додати». */
export function MyDayOwnTaskForm({
  values,
  errors,
  showErrors,
  saving,
  onChange,
  onSubmit,
}: Props) {
  const error = (field: keyof OwnTaskFormErrors) => (showErrors ? errors[field] : undefined);
  return (
    <Box
      component="form"
      noValidate
      aria-label="Нове нагадування"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: 'minmax(0, 1fr) 150px auto' },
        gap: 1,
        alignItems: 'start',
      }}
    >
      <TextField
        size="small"
        label="Що зробити?"
        value={values.title}
        disabled={saving}
        error={Boolean(error('title'))}
        helperText={error('title')}
        onChange={(event) => onChange({ ...values, title: event.target.value })}
        slotProps={{ htmlInput: { maxLength: ownTaskTitleMaxLength } }}
      />
      <TextField
        size="small"
        type="date"
        label="Коли"
        value={values.date}
        disabled={saving}
        error={Boolean(error('date'))}
        helperText={error('date')}
        onChange={(event) => onChange({ ...values, date: event.target.value })}
        slotProps={{ inputLabel: { shrink: true } }}
      />
      <Button
        type="submit"
        variant="outlined"
        color="inherit"
        disabled={saving}
        sx={{ height: 40 }}
      >
        {saving ? 'Додаю…' : 'Додати'}
      </Button>
    </Box>
  );
}
