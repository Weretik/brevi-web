import { newLeadCommentMaxLength, newLeadTextMaxLength } from '@admin/leads/model';
import { Box, Checkbox, FormControlLabel, TextField } from '@mui/material';

import type { NewLeadFormErrors, NewLeadFormValues } from '@admin/leads/model';

interface Props {
  values: NewLeadFormValues;
  errors: NewLeadFormErrors;
  showErrors: boolean;
  disabled: boolean;
  onChange: (values: NewLeadFormValues) => void;
}

type TextKey = Exclude<keyof NewLeadFormValues, 'takeForMe'>;

const fields: readonly { key: TextKey; label: string; required?: boolean; type?: string }[] = [
  { key: 'company', label: 'Назва', required: true },
  { key: 'phone', label: 'Телефон', required: true, type: 'tel' },
  { key: 'email', label: 'Email', type: 'email' },
  { key: 'region', label: 'Регіон' },
  { key: 'industry', label: 'Галузь' },
  { key: 'whomToCall', label: 'Кому дзвонити' },
];

/** «Додати ліда»: the company and its phone are required, the rest helps the first call. */
export function NewLeadFormFields({ values, errors, showErrors, disabled, onChange }: Props) {
  const error = (field: keyof NewLeadFormErrors) => (showErrors ? errors[field] : undefined);
  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      {fields.map((field) => (
        <TextField
          key={field.key}
          label={field.label}
          type={field.type}
          value={values[field.key]}
          disabled={disabled}
          error={Boolean(error(field.key))}
          helperText={error(field.key)}
          onChange={(event) => onChange({ ...values, [field.key]: event.target.value })}
          // The asterisk only: the form explains a missing value itself, without the browser bubble.
          slotProps={{
            htmlInput: { maxLength: newLeadTextMaxLength },
            inputLabel: { required: field.required },
          }}
          fullWidth
        />
      ))}
      <TextField
        label="Коментар"
        multiline
        minRows={3}
        value={values.comment}
        disabled={disabled}
        error={Boolean(error('comment'))}
        helperText={error('comment')}
        onChange={(event) => onChange({ ...values, comment: event.target.value })}
        slotProps={{ htmlInput: { maxLength: newLeadCommentMaxLength } }}
        fullWidth
      />
      <FormControlLabel
        control={
          <Checkbox
            checked={values.takeForMe}
            disabled={disabled}
            onChange={(event) => onChange({ ...values, takeForMe: event.target.checked })}
          />
        }
        label="Взяти собі"
      />
    </Box>
  );
}
