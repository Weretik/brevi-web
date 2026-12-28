import { ownTaskActions } from '@admin/tasks/model';
import { MenuItem, Stack, TextField } from '@mui/material';

import { TaskDueFields } from './task-due-fields';

import type { OwnTaskAction, OwnTaskFormErrors, OwnTaskFormValues } from '@admin/tasks/model';

interface Props {
  values: OwnTaskFormValues;
  errors: OwnTaskFormErrors;
  showErrors: boolean;
  disabled: boolean;
  onChange: (patch: Partial<OwnTaskFormValues>) => void;
}

/** «Що зробити», «Що саме», date, time and a comment of an own task about a client or a lead (правка 19.12 п.54, правка 74). */
export function OwnTaskFormFields({ values, errors, showErrors, disabled, onChange: set }: Props) {
  const error = (field: keyof OwnTaskFormErrors) => (showErrors ? errors[field] : undefined);
  return (
    <Stack sx={{ gap: 2, pt: 1 }}>
      <TextField
        select
        label="Що зробити"
        value={values.action}
        disabled={disabled}
        onChange={(event) => set({ action: event.target.value as OwnTaskAction })}
      >
        {ownTaskActions.map((action) => (
          <MenuItem key={action.value} value={action.value}>
            {action.label}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        label={values.action === 'other' ? 'Що саме' : 'Що саме (необов’язково)'}
        required={values.action === 'other'}
        value={values.details}
        disabled={disabled}
        error={Boolean(error('details'))}
        helperText={error('details')}
        onChange={(event) => set({ details: event.target.value })}
      />
      <TaskDueFields values={values} error={error('due')} disabled={disabled} onChange={set} />
      <TextField
        label="Коментар"
        multiline
        minRows={2}
        value={values.description}
        disabled={disabled}
        error={Boolean(error('description'))}
        helperText={error('description')}
        onChange={(event) => set({ description: event.target.value })}
      />
    </Stack>
  );
}
