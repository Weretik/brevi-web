import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material';

import type { CustomerNoteActions } from '../../hooks/customer-notes/use-customer-note-actions';

/** «Видалити нотатку?»: the note leaves the card; «Історія змін» keeps its text. */
export function DeleteCustomerNoteDialog({ actions }: { actions: CustomerNoteActions }) {
  const note = actions.deleting;
  const pending = actions.removing;
  return (
    <Dialog
      open={!!note}
      onClose={pending ? undefined : actions.close}
      aria-labelledby="delete-customer-note-title"
    >
      <DialogTitle id="delete-customer-note-title">Видалити нотатку?</DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>
          «{note?.text}» зникне з картки клієнта. В «Історії змін» залишиться її текст, оновлення з
          KeepinCRM її не поверне.
        </DialogContentText>
        {actions.error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {actions.error}
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={actions.close} disabled={pending}>
          Скасувати
        </Button>
        <Button
          color="error"
          variant="contained"
          onClick={() => void actions.confirmDelete()}
          disabled={pending}
        >
          {pending && <CircularProgress color="inherit" size={18} sx={{ mr: 1 }} />}
          Видалити
        </Button>
      </DialogActions>
    </Dialog>
  );
}
