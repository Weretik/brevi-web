import {
  useConnectMyMailboxMutation,
  useDisconnectMyMailboxMutation,
  useGetMyMailboxQuery,
} from '@admin/correspondence/data-access';
import { gmailReturn } from '@admin/correspondence/model';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import type { GmailReturn } from '@admin/correspondence/model';

/**
 * The person's own mailbox: «Підключити пошту» opens Google in this tab, and Google brings the person back with
 * `?gmail=…`, which is shown once and removed from the address.
 */
export function useMailbox() {
  const mailbox = useGetMyMailboxQuery(undefined, { refetchOnMountOrArgChange: true });
  const [connect, connecting] = useConnectMyMailboxMutation();
  const [disconnect, disconnecting] = useDisconnectMyMailboxMutation();
  const [params, setParams] = useSearchParams();
  const [notice, setNotice] = useState<GmailReturn | null>(null);
  const outcome = params.get('gmail');
  const reason = params.get('reason');

  useEffect(() => {
    if (!outcome) return;
    setNotice(gmailReturn(outcome, reason));
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.delete('gmail');
        next.delete('reason');
        return next;
      },
      { replace: true },
    );
  }, [outcome, reason, setParams]);

  const run = async (action: () => Promise<unknown>, fallback: string) => {
    setNotice(null);
    try {
      await action();
      return true;
    } catch (cause) {
      setNotice({ severity: 'error', text: adminApiErrorMessage(cause, fallback) });
      return false;
    }
  };

  return {
    mailbox: mailbox.data,
    error: mailbox.error
      ? adminApiErrorMessage(mailbox.error, 'Не вдалося перевірити пошту.')
      : null,
    reload: mailbox.refetch,
    busy: connecting.isLoading || disconnecting.isLoading,
    notice,
    dismiss: () => setNotice(null),
    connect: () =>
      run(
        async () => window.location.assign(await connect().unwrap()),
        'Не вдалося відкрити сторінку Google.',
      ),
    disconnect: () => run(() => disconnect().unwrap(), 'Не вдалося відключити пошту.'),
  };
}

export type MailboxState = ReturnType<typeof useMailbox>;
