import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material';

interface Props {
  open: boolean;
  title: string;
  text: string;
  confirmLabel: string;
  /** Text of the button that changes nothing; «Скасувати» by default. */
  cancelLabel?: string;
  danger?: boolean;
  /** A second choice next to the main one. */
  extra?: { label: string; run: () => void };
  busy: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function ProductionConfirmDialog({
  open,
  title,
  text,
  confirmLabel,
  cancelLabel = 'Скасувати',
  danger = false,
  extra,
  busy,
  onClose,
  onConfirm,
}: Props) {
  return (
    <Dialog
      open={open}
      onClose={busy ? undefined : onClose}
      aria-labelledby="production-confirm-title"
    >
      <DialogTitle id="production-confirm-title">{title}</DialogTitle>
      <DialogContent>
        <DialogContentText>{text}</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={busy}>
          {cancelLabel}
        </Button>
        {extra && (
          <Button onClick={extra.run} disabled={busy}>
            {extra.label}
          </Button>
        )}
        <Button
          variant="contained"
          color={danger ? 'error' : 'primary'}
          onClick={onConfirm}
          disabled={busy}
        >
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
