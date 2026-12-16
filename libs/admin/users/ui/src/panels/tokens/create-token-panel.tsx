import {
  accessTokenLifetimes,
  defaultAccessTokenLifetime,
  validateAccessTokenName,
} from '@admin/users/model';
import { Alert, MenuItem, Stack, TextField } from '@mui/material';
import { useState } from 'react';

import { StaffSidePanel } from '../staff/staff-side-panel';

import type { AccessTokenLifetime, CreateAccessTokenInput } from '@admin/users/model';
import type { FormEvent } from 'react';

interface CreateTokenPanelProps {
  open: boolean;
  submitting: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (input: CreateAccessTokenInput) => Promise<boolean>;
}

/** A name to recognise the token by and how long it works. Mount with a new `key` per opening. */
export function CreateTokenPanel({
  error,
  onClose,
  onSubmit,
  open,
  submitting,
}: CreateTokenPanelProps) {
  const [name, setName] = useState('');
  const [lifetimeDays, setLifetimeDays] = useState<AccessTokenLifetime>(defaultAccessTokenLifetime);
  const [nameError, setNameError] = useState<string | undefined>();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const problem = validateAccessTokenName(name);
    setNameError(problem);
    if (problem) return;

    if (await onSubmit({ name, lifetimeDays })) onClose();
  };

  return (
    <StaffSidePanel
      description="Токен показується один раз одразу після створення."
      onClose={onClose}
      onSubmit={(event) => void handleSubmit(event)}
      open={open}
      submitLabel="Створити"
      submitting={submitting}
      title="Новий токен CLI"
    >
      <Stack spacing={2}>
        {error ? <Alert severity="error">{error}</Alert> : null}
        <TextField
          error={Boolean(nameError)}
          helperText={nameError ?? 'Де він працюватиме, наприклад «Ноутбук».'}
          label="Назва"
          onChange={(event) => setName(event.target.value)}
          required
          value={name}
        />
        <TextField
          label="Термін дії"
          onChange={(event) => setLifetimeDays(Number(event.target.value) as AccessTokenLifetime)}
          select
          value={lifetimeDays}
        >
          {accessTokenLifetimes.map((days) => (
            <MenuItem key={days} value={days}>
              {days} днів
            </MenuItem>
          ))}
        </TextField>
      </Stack>
    </StaffSidePanel>
  );
}
