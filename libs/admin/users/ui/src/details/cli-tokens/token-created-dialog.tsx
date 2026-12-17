import { formatAccessTokenDate } from '@admin/users/model';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from '@mui/material';
import { useId, useState } from 'react';

import type { CreatedAccessToken } from '@admin/users/model';

interface TokenCreatedDialogProps {
  /** The new token; the dialog is open while it is set. */
  created: CreatedAccessToken | null;
  onClose: () => void;
}

/** Shows the new token once: the server keeps only its hash, so it cannot be shown again. */
export function TokenCreatedDialog({ created, onClose }: TokenCreatedDialogProps) {
  const titleId = useId();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    if (!created) return;
    await navigator.clipboard.writeText(created.token);
    setCopied(true);
  };

  return (
    <Dialog
      aria-labelledby={titleId}
      fullWidth
      maxWidth="sm"
      onClose={onClose}
      open={created !== null}
    >
      <DialogTitle id={titleId}>Токен «{created?.name}» створено</DialogTitle>
      <DialogContent sx={{ display: 'grid', gap: 2 }}>
        <Alert severity="warning">
          Скопіюйте токен зараз: після закриття вікна його не можна буде побачити знову. Нікому його
          не передавайте.
        </Alert>
        <Box
          sx={{
            bgcolor: 'action.hover',
            borderRadius: 1,
            fontFamily: 'monospace',
            overflowWrap: 'anywhere',
            p: 1.5,
          }}
        >
          {created?.token}
        </Box>
        <Typography color="text.secondary" variant="body2">
          Діє до {created ? formatAccessTokenDate(created.expiresAt) : ''}. Вставте його командою{' '}
          <Box component="code">brevi login</Box>.
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => void copy()} startIcon={<ContentCopyIcon />}>
          {copied ? 'Скопійовано' : 'Скопіювати'}
        </Button>
        <Button onClick={onClose} variant="contained">
          Готово
        </Button>
      </DialogActions>
    </Dialog>
  );
}
