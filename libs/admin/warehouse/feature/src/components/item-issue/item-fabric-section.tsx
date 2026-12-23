import { adminApiErrorMessage } from '@admin/shared/api-client';
import {
  useGetFabricStockQuery,
  useGetItemFabricQuery,
  useRefreshItemFabricPlanMutation,
} from '@admin/warehouse/data-access';
<<<<<<< HEAD
import { planLeftToTransfer, returnablePairs, usageMovementRow } from '@admin/warehouse/model';
=======
import { itemUsageRows, returnablePairs, usageMovementRow } from '@admin/warehouse/model';
>>>>>>> origin/fix/keep-drawers-open-after-save
import { ItemFabricCard, MovementCancelDialog } from '@admin/warehouse/ui';
import { Alert, LinearProgress } from '@mui/material';
import { useState } from 'react';

import { ItemIssueDrawer } from './item-issue-drawer';
import { ItemReturnDrawer } from './item-return-drawer';
import { useMovementCancel } from '../../hooks/movements/use-movement-cancel';
import { FabricMovementEditDrawer } from '../movements/fabric-movement-edit-drawer';

import type { ItemFabricScope } from '@admin/warehouse/data-access';
import type { FabricMovementRow } from '@admin/warehouse/model';

interface Props {
  orderId: number;
  itemId: number;
  /** «orders» in «Виробничі завдання», «stock» in «Склад тканин». */
  scope: ItemFabricScope;
  onMessage: (message: string) => void;
}

/** The fabric card of an item: «План», «Факт» and the panels that write off, correct and return fabric. */
export function ItemFabricSection({ orderId, itemId, scope, onMessage }: Props) {
  const { data, isLoading, error } = useGetItemFabricQuery({ orderId, itemId, scope });
  const [issuing, setIssuing] = useState<'rows' | 'plan' | null>(null);
  const [returning, setReturning] = useState(false);
  const [editing, setEditing] = useState<FabricMovementRow | null>(null);
  const stock = useGetFabricStockQuery(undefined, { skip: !issuing && !editing });
  const [refresh, refreshing] = useRefreshItemFabricPlanMutation();
  const cancelling = useMovementCancel(onMessage);

  async function refreshPlan() {
    if (!data) return;
    try {
      await refresh({
        orderId,
        itemId,
        body: { orderVersion: data.orderVersion, planVersion: data.planVersion },
      }).unwrap();
      onMessage('План оновлено за поточною нормою.');
    } catch (failure) {
      onMessage(adminApiErrorMessage(failure, 'Не вдалося оновити план.'));
    }
  }

  if (isLoading) return <LinearProgress />;
  if (error || !data) return <Alert severity="error">Не вдалося завантажити тканину.</Alert>;
  const busy = cancelling.busy || refreshing.isLoading;
  const edited = itemUsageRows(data).find((row) => row.movement.id === editing?.id);
  return (
    <>
      <ItemFabricCard
        fabric={data}
        busy={busy}
        onIssue={data.canIssue ? () => setIssuing('rows') : undefined}
        onTransferPlan={
          data.canIssue && planLeftToTransfer(data).length > 0
            ? () => setIssuing('plan')
            : undefined
        }
        onRefreshPlan={data.canIssue ? () => void refreshPlan() : undefined}
        onEditUsage={data.canIssue ? (row) => setEditing(usageMovementRow(row, data)) : undefined}
        onCancelUsage={
          data.canIssue ? (row) => cancelling.request(usageMovementRow(row, data)) : undefined
        }
        onReturn={
          data.canReturn && returnablePairs(data.pairs).length > 0
            ? () => setReturning(true)
            : undefined
        }
      />
      {returning && (
        <ItemReturnDrawer card={data} onClose={() => setReturning(false)} onSaved={onMessage} />
      )}
      {(issuing || editing) && stock.isFetching && <LinearProgress />}
      {(issuing || editing) && stock.error && (
        <Alert severity="error">Не вдалося завантажити залишки.</Alert>
      )}
      {issuing && stock.data && (
        <ItemIssueDrawer
          card={data}
          fabrics={stock.data.fabrics}
<<<<<<< HEAD
          fromPlan={issuing === 'plan'}
          onClose={() => setIssuing(null)}
          onSaved={saved(() => setIssuing(null))}
=======
          onClose={() => setIssuing(false)}
          onSaved={onMessage}
>>>>>>> origin/fix/keep-drawers-open-after-save
        />
      )}
      {editing && stock.data && (
        <FabricMovementEditDrawer
          row={edited ? usageMovementRow(edited, data) : editing}
          fabrics={stock.data.fabrics}
          onClose={() => setEditing(null)}
          onSaved={onMessage}
        />
      )}
      <MovementCancelDialog
        row={cancelling.pending}
        mode={cancelling.mode}
        modes={cancelling.modes}
        reason={cancelling.reason}
        error={cancelling.error}
        busy={cancelling.busy}
        onMode={cancelling.setMode}
        onChange={cancelling.change}
        onClose={cancelling.cancel}
        onConfirm={() => void cancelling.confirm()}
      />
    </>
  );
}
