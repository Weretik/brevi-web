import {
  useGetProductionItemWorkQuery,
  useGetWorkChoicesQuery,
  useRecalculateProductionWorkMutation,
  useVoidProductionWorkMutation,
} from '@admin/production/data-access';
import { ProductionItemWorkPanel } from '@admin/production/ui';
import { usePageRights } from '@admin/shared/ui';
import { Alert, LinearProgress } from '@mui/material';
import { useState } from 'react';

import { ProductionWorkDrawer } from './production-work-drawer';
import { ProductionWorkVoidDialog } from './production-work-void-dialog';
import { useStockReason } from '../../hooks/stock/use-stock-reason';

import type { ProductionItem, ProductionOrder, ProductionWork } from '@admin/production/model';

interface Props {
  order: ProductionOrder;
  item: ProductionItem;
  onMessage: (message: string) => void;
}

/** «Робота» of an item in the order card: plan sewn and cut, records, «Додати роботу» and «Скасувати запис». */
export function ProductionItemWorkSection({ order, item, onMessage }: Props) {
  const { data, isLoading, error } = useGetProductionItemWorkQuery({
    orderId: order.id,
    itemId: item.id,
  });
  const { can } = usePageRights();
  const [recording, setRecording] = useState(false);
  const choices = useGetWorkChoicesQuery(undefined, { skip: !recording });
  const [voidWork] = useVoidProductionWorkMutation();
  const [recalculate, recalculation] = useRecalculateProductionWorkMutation();
  const reversal = useStockReason<ProductionWork>(
    (work, reason) => voidWork({ workId: work.id, reason }).unwrap(),
    onMessage,
    'Не вдалося скасувати запис роботи.',
  );

  const onRecalculate = async () => {
    try {
      await recalculate({ orderId: order.id, itemId: item.id }).unwrap();
      onMessage('Роботу перераховано за поточною розцінкою.');
    } catch {
      onMessage('Не вдалося перерахувати роботу.');
    }
  };

  if (isLoading) return <LinearProgress />;
  if (error || !data) return <Alert severity="error">Не вдалося завантажити роботу.</Alert>;
  return (
    <>
      <ProductionItemWorkPanel
        work={data}
        busy={reversal.busy || recalculation.isLoading}
        withPay={order.permissions.seesSewingRate}
        onRecord={
          data.canRecord && can('create', 'work-log') ? () => setRecording(true) : undefined
        }
        onVoid={data.canRecord && can('edit', 'work-log') ? reversal.request : undefined}
        onRecalculate={
          data.canRecalculate && can('edit', 'work-log') ? () => void onRecalculate() : undefined
        }
      />
      {recording && choices.isFetching && <LinearProgress />}
      {recording && choices.error && (
        <Alert severity="error">Не вдалося завантажити працівників.</Alert>
      )}
      {recording && choices.data && (
        <ProductionWorkDrawer
          choices={choices.data}
          item={{
            orderId: order.id,
            orderNumber: order.number,
            clientName: order.clientName,
            itemId: item.id,
            modelName: item.modelName,
            quantity: data.quantity,
            sewn: data.sewn,
            cut: data.cut,
            sewingRate: data.sewingRate,
          }}
          onClose={() => setRecording(false)}
          onSaved={(message) => {
            setRecording(false);
            onMessage(message);
          }}
        />
      )}
      <ProductionWorkVoidDialog reversal={reversal} />
    </>
  );
}
