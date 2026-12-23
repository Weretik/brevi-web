import { useSavedNotice } from '@admin/references/ui';
import { roleTitleMaxLength, validateRoleTitle } from '@admin/users/model';
import { Alert, Stack, TextField } from '@mui/material';
import { useState } from 'react';

import { StaffSidePanel } from '../staff/staff-side-panel';

import type { FormEvent } from 'react';

interface NewRolePanelProps {
  open: boolean;
  submitting: boolean;
  /** Server error to show above the form. */
  error: string | null;
  onClose: () => void;
  /** Resolves true when the role was created; the panel empties for the next one and stays open. */
  onSubmit: (title: string) => Promise<boolean>;
}

/** «Нова роль»: the role starts without rights; they are given or copied after it opens. */
export function NewRolePanel({ error, onClose, onSubmit, open, submitting }: NewRolePanelProps) {
  const [title, setTitle] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);

  const { notice, showNotice, clearNotice } = useSavedNotice();

  const handleClose = () => {
    setTitle('');
    setFieldError(null);
    clearNotice();
    onClose();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateRoleTitle(title);
    setFieldError(validation);
    if (validation) return;

    if (await onSubmit(title)) {
      setTitle('');
      showNotice(`Роль «${title.trim()}» створено. Закрийте панель і позначте, що вона бачить.`);
    }
  };

  return (
    <StaffSidePanel
      notice={notice}
      description="Нова роль спочатку нічого не бачить. Потім позначте права або скопіюйте їх з іншої ролі."
      onClose={handleClose}
      onSubmit={(event) => void handleSubmit(event)}
      open={open}
      submitLabel="Створити"
      submitting={submitting}
      title="Нова роль"
    >
      <Stack spacing={2}>
        {error ? <Alert severity="error">{error}</Alert> : null}
        <TextField
          autoFocus
          error={Boolean(fieldError)}
          helperText={fieldError ?? `Від 1 до ${roleTitleMaxLength} символів, наприклад «Логіст».`}
          label="Назва ролі"
          onChange={(event) => setTitle(event.target.value)}
          required
          slotProps={{ htmlInput: { maxLength: roleTitleMaxLength } }}
          value={title}
        />
      </Stack>
    </StaffSidePanel>
  );
}
