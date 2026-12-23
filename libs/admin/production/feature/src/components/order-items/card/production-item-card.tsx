import { formatDay } from '@admin/production/model';
import { ProductionItemStages } from '@admin/production/ui';
import { InlineEditors } from '@admin/references/ui';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import { Alert, Button, Paper, Stack, Typography } from '@mui/material';

import { ProductionItemForms } from './production-item-forms';
import { ProductionItemTabs } from './production-item-tabs';

import type { useProductionOrderFiles } from '../../../hooks/files/use-production-order-files';
import type { useProductionOrderEditor } from '../../../hooks/order-editor/use-production-order-editor';
import type { useProductionItemCard } from '../../../hooks/order-items/use-production-item-card';
import type { useProductionItemTracking } from '../../../hooks/tracking/use-production-item-tracking';
import type { ProductionItem, ProductionOrder } from '@admin/production/model';
import type { Ref } from 'react';

interface Props {
  ref: Ref<HTMLElement>;
  order: ProductionOrder;
  item: ProductionItem;
  card: ReturnType<typeof useProductionItemCard>;
  editor: ReturnType<typeof useProductionOrderEditor>;
  tracking: ReturnType<typeof useProductionItemTracking>;
  files: ReturnType<typeof useProductionOrderFiles>;
}

/**
 * The item chosen in the table, right under it: which position it is, the stage bar, and its tabs. The forms of
 * the item open here as blocks, not as side panels.
 */
export function ProductionItemCard({ ref, order, item, card, editor, tracking, files }: Props) {
  const { canEdit, canTrack } = order.permissions;
  const index = order.items.findIndex((x) => x.id === item.id);
  const fabric = [item.fabricCode, [item.mainColor, ...item.additionalColors].join(' + ')]
    .filter(Boolean)
    .join(' · ');
  return (
    <Paper
      ref={ref}
      component="section"
      variant="outlined"
      aria-labelledby="production-item-card-title"
      sx={{ p: { xs: 1.5, sm: 2.5 }, scrollMarginTop: 80, minWidth: 0 }}
    >
      <Stack
        direction="row"
        sx={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, mb: 1.5 }}
      >
        <div>
          <Typography id="production-item-card-title" variant="h6" component="h2">
            Позиція {index + 1} з {order.items.length}: {item.modelName}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {item.quantity} шт. · готово до {formatDay(item.dueDate)}
            {fabric && ` · ${fabric}`}
          </Typography>
        </div>
        {canEdit && !card.editing && (
          <Button
            startIcon={<EditOutlinedIcon />}
            onClick={card.edit}
            sx={{ alignSelf: 'flex-start' }}
          >
            Редагувати позицію
          </Button>
        )}
      </Stack>
      <ProductionItemStages
        item={item}
        busy={tracking.busy}
        onSelect={canTrack ? (stage) => card.selectStage(item, stage) : undefined}
      />
      {card.message && (
        <Alert
          severity={card.message.error ? 'error' : 'success'}
          onClose={card.closeMessage}
          sx={{ mt: 2 }}
        >
          {card.message.text}
        </Alert>
      )}
      <InlineEditors onChange={card.unsaved.onFormsChange}>
        <ProductionItemForms order={order} card={card} editor={editor} tracking={tracking} />
        {!card.editing && (
          <Stack sx={{ mt: 1 }}>
            <ProductionItemTabs
              key={`${item.id}-${card.unsaved.discards}`}
              order={order}
              item={item}
              tab={card.tab}
              tracking={tracking}
              files={files}
              onTab={card.setTab}
              onShip={() => card.ship(item)}
              onMessage={card.say}
            />
          </Stack>
        )}
      </InlineEditors>
    </Paper>
  );
}
