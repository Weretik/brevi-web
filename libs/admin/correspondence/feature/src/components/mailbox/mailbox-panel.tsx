import { mailboxHistory, mailboxProblem } from '@admin/correspondence/model';
import { usePageRights } from '@admin/shared/ui';
import { Alert, Button, Stack, Typography } from '@mui/material';
import { useState } from 'react';

import { DisconnectMailboxDialog } from './disconnect-mailbox-dialog';

import type { MailboxState } from './use-mailbox';

/** The own mailbox: only its problem with what to do, the history progress, the address and «Відключити». */
export function MailboxPanel({ state }: { state: MailboxState }) {
  const [asking, setAsking] = useState(false);
  const { canEdit } = usePageRights();
  const { mailbox, busy } = state;
  const problem = mailbox && mailboxProblem(mailbox);
  const history = mailbox && mailboxHistory(mailbox);
  const canConnect = canEdit && mailbox?.configured && (!mailbox.address || mailbox.needsReconnect);

  return (
    <Stack sx={{ gap: 1, mb: 2 }}>
      {state.error && (
        <Alert
          severity="error"
          action={<Button onClick={() => void state.reload()}>Повторити</Button>}
        >
          {state.error}
        </Alert>
      )}
      {state.notice && (
        <Alert severity={state.notice.severity} onClose={state.dismiss}>
          {state.notice.text}
        </Alert>
      )}
      {problem && (
        <Alert
          severity="warning"
          action={
            canConnect ? (
              <Button disabled={busy} onClick={() => void state.connect()}>
                Підключити пошту
              </Button>
            ) : undefined
          }
        >
          {problem}
        </Alert>
      )}
      {history && <Alert severity="info">{history}</Alert>}
      {mailbox?.address && (
        <Stack direction="row" sx={{ gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
          <Typography variant="body2" color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>
            Ваша робоча пошта: {mailbox.address}
          </Typography>
          {canEdit && (
            <Button size="small" disabled={busy} onClick={() => setAsking(true)}>
              Відключити
            </Button>
          )}
        </Stack>
      )}
      {asking && (
        <DisconnectMailboxDialog
          busy={busy}
          onCancel={() => setAsking(false)}
          onConfirm={() => void state.disconnect().then(() => setAsking(false))}
        />
      )}
    </Stack>
  );
}
