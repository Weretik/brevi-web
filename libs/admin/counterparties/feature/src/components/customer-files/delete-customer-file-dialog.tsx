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

import type { CustomerFile } from '@admin/counterparties/model';

interface Props {
  file: CustomerFile | null;
  pending: boolean;
  error: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}

/** «Видалити файл?»: the file disappears from the card; the history keeps a line about it. */
export function DeleteCustomerFileDialog({ file, pending, error, onCancel, onConfirm }: Props) {
  return (
    <Dialog
      open={!!file}
      onClose={pending ? undefined : onCancel}
      aria-labelledby="delete-customer-file-title"
    >
      <DialogTitle id="delete-customer-file-title">Видалити файл?</DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ overflowWrap: 'anywhere' }}>
          «{file?.name}» зникне з картки клієнта. В «Історії змін» залишиться запис про видалення.
        </DialogContentText>
        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel} disabled={pending}>
          Скасувати
        </Button>
        <Button color="error" variant="contained" onClick={onConfirm} disabled={pending}>
          {pending && <CircularProgress color="inherit" size={18} sx={{ mr: 1 }} />}
          Видалити
        </Button>
      </DialogActions>
    </Dialog>
  );
}
