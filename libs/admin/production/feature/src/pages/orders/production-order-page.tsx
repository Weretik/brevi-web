import { ReferenceListAlerts, ReferencePageHeader } from '@admin/references/ui';
import { Alert, Box, CircularProgress } from '@mui/material';
import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';

import { ProductionOrderContent } from './production-order-content';
import { ProductionOrderActions } from '../../components/orders/page/actions/production-order-actions';
import { ProductionOrderDialogs } from '../../components/orders/page/actions/production-order-dialogs';
import { ProductionOrderPrintPreview } from '../../components/orders/page/actions/production-order-print-preview';
import { ProductionOrderSidePanels } from '../../components/orders/page/drawers/production-order-side-panels';
import { useProductionOrderFiles } from '../../hooks/files/use-production-order-files';
import { useProductionOrder } from '../../hooks/order-editor/use-production-order';
import { useProductionOrderActions } from '../../hooks/order-editor/use-production-order-actions';
import { useProductionOrderEditor } from '../../hooks/order-editor/use-production-order-editor';
import { useProductionOrderPrint } from '../../hooks/order-editor/use-production-order-print';
import { useItemMessage } from '../../hooks/order-items/use-item-message';
import { useProductionItemCard } from '../../hooks/order-items/use-production-item-card';
import { useProductionTelegram } from '../../hooks/telegram/use-production-telegram';
import { useProductionItemTracking } from '../../hooks/tracking/use-production-item-tracking';
import { useProductionOrderStatus } from '../../hooks/tracking/use-production-order-status';

const parseId = (value: string | undefined) =>
  value && /^\d+$/.test(value) ? Number(value) : null;

/**
 * «Виробниче завдання № …»: the header with «Роздрукувати», «⋯» and «Редагувати», one strip of facts, a strip only
 * when an item is late or due soon, the table of items, and right under it the card of the chosen item
 * (`?item=`, `?tab=`) with its stages, tabs and forms; then the order files and the unsent message to the
 * workshop group. Only the header form and «Історія змін» open in a side panel.
 */
export function ProductionOrderPage() {
  const id = parseId(useParams<{ id: string }>().id);
  const navigate = useNavigate();
  const { state } = useLocation() as { state: { fromList?: boolean } | null };
  const [historyOpen, setHistoryOpen] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const data = useProductionOrder(id, historyOpen);
  const order = data.order;
  const editor = useProductionOrderEditor(order, setMessage);
  const actions = useProductionOrderActions(order, {
    onCopied: (copy) => {
      setHistoryOpen(false);
      setMessage(`Створено копію № ${copy.number}.`);
      navigate(`/production/orders/${copy.id}`);
    },
    onDeleted: () => navigate('/production/orders', { replace: true }),
    onError: setMessage,
  });
  const itemResult = useItemMessage();
  const tracking = useProductionItemTracking(order, itemResult.show);
  const status = useProductionOrderStatus(order, setMessage);
  const files = useProductionOrderFiles(order, (text, itemId, failed) =>
    itemId === null ? setMessage(text) : itemResult.show(text, failed),
  );
  const telegram = useProductionTelegram(order, setMessage);
  const card = useProductionItemCard(order, editor, tracking, itemResult);
  const printing = useProductionOrderPrint();

  if (id === null) return <Alert severity="error">Такого завдання немає.</Alert>;
  if (data.error)
    return (
      <ReferenceListAlerts
        error={data.error}
        loading={false}
        onRetry={() => void data.reload()}
        actionMessage={null}
        onCloseActionMessage={() => undefined}
      />
    );
  if (!order)
    return (
      <Box sx={{ display: 'grid', placeItems: 'center', py: 6 }}>
        <CircularProgress aria-label="Відкриваємо завдання" />
      </Box>
    );

  const { permissions } = order;

  return (
    <Box sx={{ minWidth: 0 }}>
      <ReferencePageHeader
        overline="Виробничі завдання"
        title={`Завдання № ${order.number}`}
        subtitle={order.clientName}
        actions={
          <ProductionOrderActions
            permissions={permissions}
            copying={actions.copying}
            onPrint={printing.print}
            printModels={order.items.map((item) => ({
              id: item.id,
              label: `${item.position}. ${item.modelName}`,
            }))}
            statusBusy={status.busy}
            onBack={() => (state?.fromList ? navigate(-1) : navigate('/production/orders'))}
            onHistory={() => setHistoryOpen(true)}
            onCopy={() => void actions.copy()}
            onClose={() => void status.close()}
            onCancel={status.requestCancel}
            onReopen={() => void status.reopen()}
            onDelete={actions.requestDelete}
            onEdit={() => card.unsaved.run(editor.editHeader)}
          />
        }
      />
      <ReferenceListAlerts
        error={null}
        loading={false}
        onRetry={() => undefined}
        actionMessage={message}
        onCloseActionMessage={() => setMessage(null)}
      />
      <ProductionOrderContent
        order={order}
        card={card}
        editor={editor}
        tracking={tracking}
        files={files}
        telegram={telegram}
      />
      <ProductionOrderDialogs
        order={order}
        card={card}
        tracking={tracking}
        status={status}
        files={files}
        actions={actions}
      />
      <ProductionOrderSidePanels
        order={order}
        editor={editor}
        history={{
          open: historyOpen,
          changes: data.history,
          loading: data.historyLoading,
          error: data.historyError,
          onClose: () => setHistoryOpen(false),
        }}
      />
      <ProductionOrderPrintPreview order={order} printing={printing} />
    </Box>
  );
}

export default ProductionOrderPage;
