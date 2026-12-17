import CloseIcon from '@mui/icons-material/Close';
import { Alert, Box, Button, Divider, Drawer, IconButton, Stack, Typography } from '@mui/material';
import { useId } from 'react';

import { AccessTokenList } from '../../details/cli-tokens/access-token-list';

import type { AccessToken } from '@admin/users/model';

interface StaffTokensPanelProps {
  /** Whose tokens; the panel is open while it is set. */
  email: string | null;
  tokens: readonly AccessToken[];
  now: Date;
  error: string | null;
  onRetry: () => void;
  onClose: () => void;
  onRevoke: (token: AccessToken) => void;
}

/** The director's view of someone's CLI tokens, with «Відкликати». */
export function StaffTokensPanel({
  email,
  error,
  now,
  onClose,
  onRetry,
  onRevoke,
  tokens,
}: StaffTokensPanelProps) {
  const titleId = useId();

  return (
    <Drawer
      anchor="right"
      onClose={onClose}
      open={email !== null}
      slotProps={{
        paper: {
          'aria-labelledby': titleId,
          sx: { bgcolor: 'background.default', maxWidth: '100vw', width: { xs: '100%', sm: 440 } },
        },
      }}
    >
      <Stack
        direction="row"
        sx={{ alignItems: 'flex-start', justifyContent: 'space-between', px: 3, py: 2.5 }}
      >
        <Box>
          <Typography component="h2" id={titleId} variant="h6">
            Токени CLI
          </Typography>
          <Typography color="text.secondary" variant="body2">
            {email}
          </Typography>
        </Box>
        <IconButton aria-label="Закрити панель" edge="end" onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </Stack>
      <Divider />
      <Stack spacing={2} sx={{ p: 3 }}>
        {error ? (
          <Alert action={<Button onClick={onRetry}>Повторити</Button>} severity="error">
            {error}
          </Alert>
        ) : null}
        {!error && tokens.length === 0 ? (
          <Typography variant="body2">Токенів немає.</Typography>
        ) : null}
        <AccessTokenList now={now} onRevoke={onRevoke} tokens={tokens} />
      </Stack>
    </Drawer>
  );
}
