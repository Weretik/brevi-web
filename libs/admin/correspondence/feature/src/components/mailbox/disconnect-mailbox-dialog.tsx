import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material';

interface Props {
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

/** Confirmation of «Відключити»: what stops and what stays. */
export function DisconnectMailboxDialog({ busy, onCancel, onConfirm }: Props) {
  return (
    <Dialog
      open
      onClose={() => {
        if (!busy) onCancel();
      }}
      aria-labelledby="disconnect-mailbox-title"
    >
      <DialogTitle id="disconnect-mailbox-title">Відключити пошту?</DialogTitle>
      <DialogContent>
        <DialogContentText>
          Нові листи більше не завантажуватимуться, а файли листів не відкриватимуться. Уже
          завантажені листи залишаться в картках.
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button disabled={busy} onClick={onCancel}>
          Скасувати
        </Button>
        <Button color="error" disabled={busy} onClick={onConfirm}>
          Відключити
        </Button>
      </DialogActions>
    </Dialog>
  );
}
