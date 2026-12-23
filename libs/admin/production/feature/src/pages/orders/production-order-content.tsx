import { useCachedItemWork } from '@admin/production/data-access';
import { orderSewnTotals, productionOrderOverview, todayIso } from '@admin/production/model';
import {
  ProductionItemsTable,
  ProductionOrderDueAlert,
  ProductionOrderFacts,
  ProductionOrderStatusPill,
} from '@admin/production/ui';
import { Box, Stack } from '@mui/material';
import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';

import { ProductionItemCard } from '../../components/order-items/card/production-item-card';
import { ItemFabricRowCell } from '../../components/order-items/progress/item-fabric-row-cell';
import { ItemSewnRowCell } from '../../components/order-items/progress/item-sewn-row-cell';
import { ProductionOrderWork } from '../../components/tracking/production-order-work';

import type { useProductionOrderFiles } from '../../hooks/files/use-production-order-files';
import type { useProductionOrderEditor } from '../../hooks/order-editor/use-production-order-editor';
import type { useProductionItemCard } from '../../hooks/order-items/use-production-item-card';
import type { useProductionTelegram } from '../../hooks/telegram/use-production-telegram';
import type { useProductionItemTracking } from '../../hooks/tracking/use-production-item-tracking';
import type { ProductionOrder } from '@admin/production/model';

interface Props {
  order: ProductionOrder;
  card: ReturnType<typeof useProductionItemCard>;
  editor: ReturnType<typeof useProductionOrderEditor>;
  tracking: ReturnType<typeof useProductionItemTracking>;
  files: ReturnType<typeof useProductionOrderFiles>;
  telegram: ReturnType<typeof useProductionTelegram>;
}

/** The body of an order: status, due strip, facts, items, the card of the chosen item, files and the message. */
export function ProductionOrderContent({ order, card, editor, tracking, files, telegram }: Props) {
  const navigate = useNavigate();
  const { permissions } = order;
  const overview = productionOrderOverview(order, todayIso());
  const quoteId = order.quoteId;
  const cardRef = useRef<HTMLElement>(null);
  const sewnTotals = orderSewnTotals(
    useCachedItemWork(
      order.id,
      order.items.map((x) => x.id),
    ),
  );

  /** Brings the card up when a long table or a phone keeps it below the screen. */
  function showCard() {
    const top = cardRef.current?.getBoundingClientRect().top ?? 0;
    if (top > window.innerHeight * 0.7)
      cardRef.current?.scrollIntoView?.({ block: 'start', behavior: 'smooth' });
  }

  return (
    <>
      {order.status !== 'New' && (
        <Box sx={{ mb: 2 }}>
          <ProductionOrderStatusPill status={order.status} />
        </Box>
      )}
      <ProductionOrderDueAlert overview={overview} />
      <ProductionOrderFacts
        order={order}
        overview={overview}
        onOpenQuote={quoteId === null ? undefined : () => navigate(`/crm/quotes/${quoteId}`)}
        sewn={permissions.seesSewingRate && sewnTotals.known > 0 ? sewnTotals : null}
      />
      <Stack sx={{ gap: 2 }}>
        <ProductionItemsTable
          items={order.items}
          overview={overview}
          selectedId={card.item?.id ?? null}
          busy={tracking.busy}
          onOpen={(item) => {
            card.open(item);
            showCard();
          }}
          onSelectStage={permissions.canTrack ? card.selectStage : undefined}
          renderSewn={
            permissions.seesSewingRate
              ? (item) => <ItemSewnRowCell order={order} item={item} />
              : undefined
          }
          renderFabric={(item) => <ItemFabricRowCell order={order} item={item} />}
        />
        {card.item && (
          <ProductionItemCard
            ref={cardRef}
            order={order}
            item={card.item}
            card={card}
            editor={editor}
            tracking={tracking}
            files={files}
          />
        )}
        <ProductionOrderWork
          order={order}
          filesBusy={files.busy}
          telegramBusy={telegram.busy}
          onUpload={(kind, file) => void files.add(null, kind, file)}
          onDeleteFile={files.requestDelete}
          onSendTelegram={() => void telegram.send()}
          onOpenSettings={permissions.canTrack ? () => navigate('/production/settings') : undefined}
        />
      </Stack>
    </>
  );
}
