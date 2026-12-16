import { useGetMyAccessTokensQuery } from '@admin/users/data-access';
import {
  CliTokensCard,
  ConfirmActionDialog,
  CreateTokenPanel,
  TokenCreatedDialog,
} from '@admin/users/ui';
import { useState } from 'react';

import { useCliTokenActions } from '../hooks/tokens/use-cli-token-actions';

/** «Токени CLI» of «Мій кабінет» with its panel and dialogs (BreviERP CLI-001). */
export function CliTokensSection() {
  const tokensQuery = useGetMyAccessTokensQuery();
  const actions = useCliTokenActions();
  const [now] = useState(() => new Date());

  return (
    <>
      <CliTokensCard
        error={tokensQuery.isError}
        loading={tokensQuery.isFetching}
        now={now}
        onCreate={actions.openCreate}
        onRetry={() => void tokensQuery.refetch()}
        onRevoke={actions.requestRevoke}
        tokens={tokensQuery.currentData ?? []}
      />
      <CreateTokenPanel
        error={actions.error}
        key={actions.isCreateOpen ? 'open' : 'closed'}
        onClose={actions.close}
        onSubmit={actions.submitCreate}
        open={actions.isCreateOpen}
        submitting={actions.creating}
      />
      <TokenCreatedDialog created={actions.created} onClose={actions.closeCreated} />
      <ConfirmActionDialog
        confirmLabel="Відкликати"
        description={`Токен «${actions.revokeTarget?.name ?? ''}» перестане працювати одразу. Це не можна скасувати.`}
        destructive
        error={actions.error}
        onCancel={actions.close}
        onConfirm={() => void actions.confirmRevoke()}
        open={actions.revokeTarget !== null}
        submitting={actions.revoking}
        title="Відкликати токен?"
      />
    </>
  );
}
