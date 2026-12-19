import { Alert, Button, Stack, TextField } from '@mui/material';

import {
  customerNoteMaxLength,
  useCustomerNoteAdd,
} from '../../hooks/customer-notes/use-customer-note-add';

/** «Додати нотатку» above the notes of a client card; the date and author are set by BreviERP. */
export function CustomerNoteForm({ customerPublicId }: { customerPublicId: string }) {
  const note = useCustomerNoteAdd(customerPublicId);
  return (
    <Stack
      component="form"
      spacing={1}
      onSubmit={(event) => {
        event.preventDefault();
        void note.submit();
      }}
    >
      <TextField
        label="Нова нотатка"
        multiline
        minRows={2}
        value={note.text}
        onChange={(event) => note.setText(event.target.value)}
        slotProps={{ htmlInput: { maxLength: customerNoteMaxLength } }}
        disabled={note.saving}
      />
      {note.error && <Alert severity="error">{note.error}</Alert>}
      <Stack direction="row">
        <Button type="submit" variant="contained" disabled={!note.canSave || note.saving}>
          Додати нотатку
        </Button>
      </Stack>
    </Stack>
  );
}
