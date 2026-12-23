import { itemStageMove } from '@admin/production/model';
import { useState } from 'react';

import { useProductionItemAddress } from './use-production-item-address';
import { useUnsavedChanges } from './use-unsaved-changes';

import type { useItemMessage } from './use-item-message';
import type { ProductionItemTab } from './use-production-item-address';
import type { useProductionOrderEditor } from '../order-editor/use-production-order-editor';
import type { useProductionItemTracking } from '../tracking/use-production-item-tracking';
import type {
  ItemStageMove,
  ProductionItem,
  ProductionOrder,
  ProductionStage,
} from '@admin/production/model';

export interface PendingStage {
  item: ProductionItem;
  stage: ProductionStage;
  move: Exclude<ItemStageMove, { kind: 'ship' }>;
}

/** The item under the table: which one and which tab, its open form and the stage waiting for a confirmation. */
export function useProductionItemCard(
  order: ProductionOrder | null,
  editor: ReturnType<typeof useProductionOrderEditor>,
  tracking: ReturnType<typeof useProductionItemTracking>,
  result: ReturnType<typeof useItemMessage>,
) {
  const address = useProductionItemAddress(order);
  const [pending, setPending] = useState<PendingStage | null>(null);
  const unsaved = useUnsavedChanges(() => {
    editor.close();
    tracking.closeShipping();
  });
  const { item, tab } = address;

  /** Shows an item; the result of the previous one goes away with it. */
  function show(next: ProductionItem, nextTab?: ProductionItemTab) {
    if (next.id !== item?.id) result.clear();
    address.open(next, nextTab);
  }

  const ship = (target: ProductionItem) =>
    unsaved.run(() => {
      if (target.id !== item?.id) show(target);
      tracking.openShipping(target);
    });

  return {
    item,
    tab,
    unsaved,
    editing: editor.editing?.kind === 'item' && editor.editing.item.id === item?.id,
    shipping: tracking.shipping !== null && tracking.shipping.item.id === item?.id,
    open: (next: ProductionItem) => unsaved.run(() => show(next)),
    setTab: (next: ProductionItemTab) => item && unsaved.run(() => show(item, next)),
    edit: () => item && unsaved.run(() => editor.editItem(item)),
    ship,
    selectStage: (target: ProductionItem, stage: ProductionStage) => {
      const move = itemStageMove(target, stage);
      if (move.kind === 'ship') ship(target);
      else setPending({ item: target, stage, move });
    },
    pending,
    cancelStage: () => setPending(null),
    message: result.message,
    closeMessage: result.clear,
    /** For the forms of the tabs: a success is not repeated while the open form shows its own notice. */
    say: (text: string, error = text.startsWith('Не вдалося')) => {
      if (error || !unsaved.formOpen()) result.show(text, error);
    },
  };
}
