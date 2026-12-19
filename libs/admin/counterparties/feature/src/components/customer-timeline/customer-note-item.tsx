import { formatCardMoment } from '@admin/counterparties/model';
import { Alert, Box, Button, Stack, TextField, Typography } from '@mui/material';

import { customerNoteMaxLength } from '../../hooks/customer-notes/use-customer-note-add';

import type { CustomerNoteActions } from '../../hooks/customer-notes/use-customer-note-actions';
import type { CustomerNote } from '@admin/counterparties/model';

/** «12.05.2021 10:30 · Юлія · з KeepinCRM · змінено 19.12.2026 Олена». */
export function noteCaption(note: CustomerNote): string {
  const parts = [
    note.writtenAt ? formatCardMoment(note.writtenAt) : null,
    note.authorName,
    note.source === 'keepincrm' ? 'з KeepinCRM' : null,
    note.editedAt
      ? `змінено ${formatCardMoment(note.editedAt)}${note.editedByName ? ` ${note.editedByName}` : ''}`
      : null,
  ];
  return parts.filter(Boolean).join(' · ');
}

interface Props {
  note: CustomerNote;
  actions: CustomerNoteActions;
  canEdit: boolean;
  canDelete: boolean;
}

/** One note of a client card: its date and author, the text, «Редагувати» in place and «Видалити». */
export function CustomerNoteItem({ note, actions, canEdit, canDelete }: Props) {
  const editing = actions.editing?.publicId === note.publicId;
  const caption = noteCaption(note);
  return (
    <Box component="li" sx={{ borderBottom: 1, borderColor: 'divider', pb: 1.5 }}>
      {caption && (
        <Typography variant="body2" color="text.secondary">
          {caption}
        </Typography>
      )}
      {editing ? (
        <Stack
          component="form"
          spacing={1}
          sx={{ mt: 1 }}
          onSubmit={(event) => {
            event.preventDefault();
            void actions.save();
          }}
        >
          <TextField
            label="Текст нотатки"
            multiline
            minRows={2}
            autoFocus
            value={actions.text}
            onChange={(event) => actions.setText(event.target.value)}
            slotProps={{ htmlInput: { maxLength: customerNoteMaxLength } }}
            disabled={actions.saving}
          />
          {actions.error && <Alert severity="error">{actions.error}</Alert>}
          <Stack direction="row" spacing={1}>
            <Button
              type="submit"
              variant="contained"
              disabled={actions.saving || actions.text.trim() === ''}
            >
              Зберегти
            </Button>
            <Button onClick={actions.close} disabled={actions.saving}>
              Скасувати
            </Button>
          </Stack>
        </Stack>
      ) : (
        <>
          <Typography variant="body2" sx={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>
            {note.text}
          </Typography>
          {(canEdit || canDelete) && (
            <Stack direction="row" spacing={1} sx={{ mt: 0.5 }}>
              {canEdit && (
                <Button
                  size="small"
                  aria-label="Редагувати нотатку"
                  onClick={() => actions.startEdit(note)}
                >
                  Редагувати
                </Button>
              )}
              {canDelete && (
                <Button
                  size="small"
                  color="error"
                  aria-label="Видалити нотатку"
                  onClick={() => actions.askDelete(note)}
                >
                  Видалити
                </Button>
              )}
            </Stack>
          )}
        </>
      )}
    </Box>
  );
}
