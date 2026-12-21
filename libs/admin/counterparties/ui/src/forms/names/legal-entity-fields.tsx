import { Checkbox, FormControlLabel, Stack, TextField } from '@mui/material';

import type { LegalEntityDraft } from '@admin/counterparties/model';

export interface LegalEntityFieldsProps {
  draft: LegalEntityDraft;
  errors: Record<string, string>;
  disabled?: boolean;
  /** The primary entity stays primary until another one is made primary. */
  primaryLocked: boolean;
  onChange: (draft: LegalEntityDraft) => void;
}

const fields = [
  ['name', 'Назва юрособи', 'Повна назва, як у документах.'],
  ['taxCode', 'ЄДРПОУ / ІПН', '8, 10 або 12 цифр.'],
  ['iban', 'IBAN', 'UA і 27 цифр, можна з пробілами.'],
  ['address', 'Юридична адреса', undefined],
] as const;

/** Fields of one legal entity of a client (CP-004); only the name is required. */
export function LegalEntityFields(props: LegalEntityFieldsProps) {
  const { draft, errors, disabled, primaryLocked, onChange } = props;
  return (
    <Stack spacing={2}>
      {fields.map(([key, label, hint]) => (
        <TextField
          key={key}
          label={label}
          required={key === 'name'}
          multiline={key === 'address'}
          value={draft[key]}
          disabled={disabled}
          error={!!errors[key]}
          helperText={errors[key] ?? hint}
          onChange={(event) => onChange({ ...draft, [key]: event.target.value })}
        />
      ))}
      <FormControlLabel
        label="Основна юрособа"
        control={
          <Checkbox
            checked={draft.isPrimary}
            disabled={disabled || primaryLocked}
            onChange={(_, isPrimary) => onChange({ ...draft, isPrimary })}
          />
        }
      />
    </Stack>
  );
}
