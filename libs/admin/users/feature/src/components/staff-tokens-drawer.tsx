import { ConfirmActionDialog, StaffTokensPanel } from '@admin/users/ui';
import { useState } from 'react';

import { useStaffTokenActions } from '../hooks/tokens/use-staff-token-actions';

import type { StaffAccount } from '@admin/users/model';

interface StaffTokensDrawerProps {
  /** Whose tokens the director opened; closed while null. */
  account: StaffAccount | null;
  onClose: () => void;
}

/** «Токени CLI» of a staff member on «Користувачі», director only (BreviERP CLI-001 D7). */
export function StaffTokensDrawer({ account, onClose }: StaffTokensDrawerProps) {
  const actions = useStaffTokenActions(account);
  const [now] = useState(() => new Date());

  return (
    <>
      <StaffTokensPanel
        email={account?.email ?? null}
        error={actions.listError}
        now={now}
        onClose={onClose}
        onRetry={actions.refetch}
        onRevoke={actions.requestRevoke}
        tokens={actions.tokens}
      />
      <ConfirmActionDialog
        confirmLabel="Відкликати"
        description={`Токен «${actions.revokeTarget?.name ?? ''}» користувача ${account?.email ?? ''} перестане працювати одразу.`}
        destructive
        error={actions.error}
        onCancel={actions.cancelRevoke}
        onConfirm={() => void actions.confirmRevoke()}
        open={actions.revokeTarget !== null}
        submitting={actions.revoking}
        title="Відкликати токен?"
      />
    </>
  );
}
