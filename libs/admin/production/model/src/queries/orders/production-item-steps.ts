import {
  normalizeStages,
  productionStages,
  toggleStage,
} from '../../entities/orders/production-tracking';

import type { ProductionItem } from '../../entities/orders/production-order';
import type { ProductionStage } from '../../entities/orders/production-tracking';

/**
 * The stages an item goes through, in workshop order: «Нове» is where it starts, not a step, and «Нанесення»
 * is left out when the item has no application (unless it was ticked anyway).
 */
export function itemStageSteps(
  item: Pick<ProductionItem, 'stages' | 'applications'>,
): ProductionStage[] {
  return productionStages.filter(
    (stage) =>
      stage !== 'New' &&
      (stage !== 'Application' ||
        item.applications.length > 0 ||
        item.stages.includes('Application')),
  );
}

/** The first step after the furthest ticked one; null when the item is at «Завершено». */
export function nextItemStage(
  item: Pick<ProductionItem, 'stages' | 'applications' | 'currentStage'>,
): ProductionStage | null {
  const current = productionStages.indexOf(item.currentStage);
  return itemStageSteps(item).find((stage) => productionStages.indexOf(stage) > current) ?? null;
}

/** «4 / 10», or that an old shipment has no quantity. */
export const itemShippedText = (
  item: Pick<ProductionItem, 'shipmentUnconfirmed' | 'shippedQuantity' | 'quantity'>,
) =>
  item.shipmentUnconfirmed ? 'Кількість не вказана' : `${item.shippedQuantity} / ${item.quantity}`;

/** An order with an old shipment without pieces: the unknown is named, never counted as zero; known pieces stand apart. */
export const unconfirmedShippedText = (confirmed: number) =>
  confirmed > 0 ? `Кількість не вказана · підтверджено ${confirmed} шт.` : 'Кількість не вказана';

/** What a click on a stage does; `stages` are the ticks to save after the confirmation. */
export type ItemStageMove =
  /** «Фактично відвантажено» with pieces left: the quantity comes first. */
  | { kind: 'ship' }
  | {
      kind: 'forward' | 'untick' | 'back';
      stages: ProductionStage[];
      /** The second choice of «back»: change the tick of this one stage and keep the later ones. */
      only: { ticked: boolean; stages: ProductionStage[] } | null;
    };

/**
 * A stage after the current one is ticked, the current one is unticked, and an earlier one becomes current, so
 * the ticks after it go away. At «Завершено» the server ticks every stage, so one tick cannot be changed alone.
 */
export function itemStageMove(
  item: Pick<
    ProductionItem,
    'stages' | 'currentStage' | 'quantity' | 'shippedQuantity' | 'shipmentUnconfirmed'
  >,
  target: ProductionStage,
): ItemStageMove {
  const left = item.quantity - item.shippedQuantity;
  if (target === 'Shipped' && (item.shipmentUnconfirmed || left > 0)) return { kind: 'ship' };
  const index = productionStages.indexOf(target);
  const current = productionStages.indexOf(item.currentStage);
  if (index >= current)
    return {
      kind: index === current ? 'untick' : 'forward',
      stages: toggleStage(item.stages, target),
      only: null,
    };
  const earlier = item.stages.filter((stage) => productionStages.indexOf(stage) < index);
  return {
    kind: 'back',
    stages: normalizeStages([...earlier, target]),
    only:
      item.currentStage === 'Complete'
        ? null
        : { ticked: !item.stages.includes(target), stages: toggleStage(item.stages, target) },
  };
}
