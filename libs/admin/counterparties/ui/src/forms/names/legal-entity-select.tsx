import {
  legalEntityLabel,
  legalEntityOptions,
  resolveLegalEntity,
} from '@admin/counterparties/model';
import { MenuItem, TextField } from '@mui/material';

import type { LegalEntity, LegalEntityChoice, LegalEntityRef } from '@admin/counterparties/model';

export interface LegalEntitySelectProps {
  /** Legal entities of the chosen client. */
  entities: readonly LegalEntity[];
  /** What the person chose; undefined while nobody has chosen. */
  choice: LegalEntityChoice;
  /** The entity the record was saved with; offered even after it left the card. */
  saved?: LegalEntityRef | null;
  disabled?: boolean;
  size?: 'small' | 'medium';
  onChange: (choice: string | null) => void;
}

/**
 * «Юрособа» of a deal, a shipment or a payment (CP-004 R-06). The single entity is chosen by itself;
 * with several the person chooses. Hidden for a client without entities.
 */
export function LegalEntitySelect({
  entities,
  choice,
  saved = null,
  disabled,
  size,
  onChange,
}: LegalEntitySelectProps) {
  const options = legalEntityOptions(entities, saved);
  if (!options.length) return null;
  const value = resolveLegalEntity(choice, entities);
  const unclear = value === null && options.length > 1;
  return (
    <TextField
      select
      fullWidth
      size={size}
      label="Юрособа"
      value={options.some((option) => option.id === value) ? value : ''}
      disabled={disabled}
      helperText={unclear ? 'У клієнта кілька юросіб — оберіть потрібну.' : undefined}
      slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}
      onChange={(event) => onChange(event.target.value || null)}
    >
      <MenuItem value="">Не вказано</MenuItem>
      {options.map((option) => (
        <MenuItem key={option.id} value={option.id}>
          {legalEntityLabel(option)}
        </MenuItem>
      ))}
    </TextField>
  );
}
