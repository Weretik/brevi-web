import { productionStageLabels } from '@admin/production/model';
import { ProductionConfirmDialog } from '@admin/production/ui';

import type { PendingStage } from '../../../../hooks/order-items/use-production-item-card';
import type { ProductionItem, ProductionStage } from '@admin/production/model';

interface Props {
  pending: PendingStage | null;
  busy: boolean;
  onClose: () => void;
  onConfirm: (item: ProductionItem, stages: ProductionStage[]) => void;
}

const texts = {
  forward: { title: 'Відмітити етап?', confirm: 'Відмітити' },
  untick: { title: 'Зняти етап?', confirm: 'Зняти' },
  back: { title: 'Повернути на етап?', confirm: 'Повернути' },
};

function explain({ item, stage, move }: PendingStage) {
  const name = `Позиція ${item.position} «${item.modelName}»: етап «${productionStageLabels[stage]}».`;
  if (move.kind === 'back') return `${name} Відмітки пізніших етапів знімуться.`;
  const left = item.quantity - item.shippedQuantity;
  // Finishing ticks every stage, so say it when pieces are still in the workshop.
  if (move.kind === 'forward' && stage === 'Complete' && left > 0)
    return item.shipmentUnconfirmed
      ? `${name} Кількість відвантаження не вказана.`
      : `${name} Відвантажено ${item.shippedQuantity} з ${item.quantity} шт.`;
  return name;
}

/** The confirmation of a stage; going back also offers to change only the tick of that stage. */
export function ProductionStageDialog({ pending, busy, onClose, onConfirm }: Props) {
  const { title, confirm } = texts[pending?.move.kind ?? 'forward'];
  const only = pending?.move.only;
  return (
    <ProductionConfirmDialog
      open={pending !== null}
      title={title}
      text={pending ? explain(pending) : ''}
      confirmLabel={confirm}
      extra={
        pending && only
          ? {
              label: only.ticked ? 'Лише відмітити цей етап' : 'Лише зняти цю відмітку',
              run: () => onConfirm(pending.item, only.stages),
            }
          : undefined
      }
      busy={busy}
      onClose={onClose}
      onConfirm={() => pending && onConfirm(pending.item, pending.move.stages)}
    />
  );
}
