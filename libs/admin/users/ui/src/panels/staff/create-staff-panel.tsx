import { useSavedNotice } from '@admin/references/ui';
import { directorRole, validateStaffAccountInput } from '@admin/users/model';
import { Alert, MenuItem, Stack, TextField } from '@mui/material';
import { useState } from 'react';

import { StaffSidePanel } from './staff-side-panel';

import type {
  CreateStaffAccountInput,
  StaffAccountFieldErrors,
  StaffRoleOption,
} from '@admin/users/model';
import type { FormEvent } from 'react';

const emptyInput: CreateStaffAccountInput = {
  email: '',
  fullName: '',
  role: 'Manager',
  password: '',
  phoneNumber: '',
};

interface CreateStaffPanelProps {
  open: boolean;
  /** There can be only one director, so the option is off once one exists. */
  directorExists: boolean;
  /** Roles from «Права доступу», in the server order. */
  roleOptions: readonly StaffRoleOption[];
  submitting: boolean;
  /** Server error to show above the form. */
  error: string | null;
  onClose: () => void;
  /** Resolves true when the account was created; the panel empties for the next one and stays open. */
  onSubmit: (input: CreateStaffAccountInput) => Promise<boolean>;
}

export function CreateStaffPanel({
  directorExists,
  error,
  onClose,
  onSubmit,
  open,
  roleOptions,
  submitting,
}: CreateStaffPanelProps) {
  const [input, setInput] = useState(emptyInput);
  const [fieldErrors, setFieldErrors] = useState<StaffAccountFieldErrors>({});

  const { notice, showNotice, clearNotice } = useSavedNotice();

  const update = (change: Partial<CreateStaffAccountInput>) =>
    setInput((current) => ({ ...current, ...change }));

  const handleClose = () => {
    setInput(emptyInput);
    setFieldErrors({});
    clearNotice();
    onClose();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors = validateStaffAccountInput(input);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    if (await onSubmit(input)) {
      setInput(emptyInput);
      showNotice(`Користувача ${input.email.trim()} створено.`);
    }
  };

  return (
    <StaffSidePanel
      notice={notice}
      description="Співробітник входить до кабінету з цим email і паролем."
      onClose={handleClose}
      onSubmit={(event) => void handleSubmit(event)}
      open={open}
      submitLabel="Створити"
      submitting={submitting}
      title="Новий користувач"
    >
      <Stack spacing={2}>
        {error ? <Alert severity="error">{error}</Alert> : null}
        <TextField
          error={Boolean(fieldErrors.fullName)}
          helperText={fieldErrors.fullName}
          label="Імʼя"
          onChange={(event) => update({ fullName: event.target.value })}
          required
          value={input.fullName}
        />
        <TextField
          autoComplete="off"
          error={Boolean(fieldErrors.email)}
          helperText={fieldErrors.email}
          label="Email"
          onChange={(event) => update({ email: event.target.value })}
          required
          type="email"
          value={input.email}
        />
        <TextField
          autoComplete="off"
          error={Boolean(fieldErrors.phoneNumber)}
          helperText={fieldErrors.phoneNumber ?? 'Необовʼязково, наприклад +380 50 123 45 67.'}
          label="Телефон"
          onChange={(event) => update({ phoneNumber: event.target.value })}
          type="tel"
          value={input.phoneNumber}
        />
        <TextField
          label="Роль"
          onChange={(event) => update({ role: event.target.value })}
          select
          value={input.role}
        >
          {roleOptions.map((role) => (
            <MenuItem
              disabled={role.name === directorRole && directorExists}
              key={role.name}
              value={role.name}
            >
              {role.title}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          autoComplete="new-password"
          error={Boolean(fieldErrors.password)}
          helperText={
            fieldErrors.password ?? 'Щонайменше 8 символів. Передайте пароль користувачу особисто.'
          }
          label="Пароль"
          onChange={(event) => update({ password: event.target.value })}
          required
          type="password"
          value={input.password}
        />
      </Stack>
    </StaffSidePanel>
  );
}
