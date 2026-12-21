import { Checkbox, FormControlLabel, MenuItem, Stack, TextField } from '@mui/material';

import { CustomerResponsibleField } from './customer-responsible-field';

import type { CustomerDraft, CustomerResponsibleOption } from '@admin/counterparties/model';

export interface CustomerFieldsProps {
  draft: CustomerDraft;
  errors: Record<string, string>;
  disabled?: boolean;
  showActive?: boolean;
  /** «Відповідальний менеджер» choices; the field is shown when given (п.29). */
  responsibles?: readonly CustomerResponsibleOption[];
  /** The responsible name the card holds now. */
  responsibleName?: string | null;
  /** False on an existing card: its names and codes are edited in «Юридичні особи та назви» (CP-004). */
  showLegal?: boolean;
  onChange: (draft: CustomerDraft) => void;
}
export function CustomerFields({
  draft,
  errors,
  disabled,
  showActive = true,
  responsibles,
  responsibleName = null,
  showLegal = true,
  onChange,
}: CustomerFieldsProps) {
  return (
    <Stack spacing={2}>
      <TextField
        select
        label="Тип клієнта"
        value={draft.kind}
        disabled={disabled}
        onChange={(event) =>
          onChange({ ...draft, kind: event.target.value as CustomerDraft['kind'] })
        }
      >
        <MenuItem value="organization">Організація</MenuItem>
        <MenuItem value="person">Особа</MenuItem>
      </TextField>
      {(
        [
          ['displayName', 'Назва клієнта', 300],
          ['legalName', 'Юридична назва', 500],
          ['taxIdentity', 'ЄДРПОУ / ІПН', 80],
        ] as const
      )
        .filter(([key]) => showLegal || key === 'displayName')
        .map(([key, label, maxLength]) => (
          <TextField
            key={key}
            label={label}
            required={key === 'displayName'}
            value={draft[key]}
            disabled={disabled}
            error={!!errors[key]}
            helperText={errors[key]}
            slotProps={{ htmlInput: { maxLength } }}
            onChange={(event) => onChange({ ...draft, [key]: event.target.value })}
          />
        ))}
      <TextField
        label="Вид діяльності"
        value={draft.activityType}
        disabled={disabled}
        error={!!errors['activityType']}
        helperText={errors['activityType']}
        slotProps={{ htmlInput: { maxLength: 200 } }}
        onChange={(event) => onChange({ ...draft, activityType: event.target.value })}
      />
      <TextField
        label="Кількість працівників"
        value={draft.employeeCount}
        disabled={disabled}
        error={!!errors['employeeCount']}
        helperText={errors['employeeCount'] ?? 'Число або діапазон, наприклад 40–100.'}
        slotProps={{ htmlInput: { maxLength: 50 } }}
        onChange={(event) => onChange({ ...draft, employeeCount: event.target.value })}
      />
      {responsibles && (
        <CustomerResponsibleField
          value={draft.responsibleUserId}
          savedName={responsibleName}
          options={responsibles}
          disabled={disabled}
          onChange={(responsibleUserId) => onChange({ ...draft, responsibleUserId })}
        />
      )}
      {showActive && (
        <FormControlLabel
          label="Активний клієнт"
          control={
            <Checkbox
              checked={draft.active}
              disabled={disabled}
              onChange={(_, active) => onChange({ ...draft, active })}
            />
          }
        />
      )}
    </Stack>
  );
}
