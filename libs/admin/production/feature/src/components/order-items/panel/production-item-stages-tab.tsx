import {
  ProductionItemSection,
  ProductionItemShipments,
  ProductionItemStages,
} from '@admin/production/ui';
import { Stack } from '@mui/material';

import type { ProductionItem, ProductionOrder, ProductionStage } from '@admin/production/model';

interface Props {
  order: ProductionOrder;
  item: ProductionItem;
  busy: boolean;
  /** Asks for the confirmation «Відмітити етап?» before ticking. */
  onAskStage: (stage: ProductionStage) => void;
  onShip: () => void;
  onCancelShipment: (shipmentId: number) => void;
}

/** The «Стадії» tab: the stage chips and the shipments by parts; only the head of the workshop changes them. */
export function ProductionItemStagesTab({
  order,
  item,
  busy,
  onAskStage,
  onShip,
  onCancelShipment,
}: Props) {
  const canTrack = order.permissions.canTrack;
  return (
    <Stack sx={{ gap: 2 }}>
      <ProductionItemSection title="Етапи">
        <ProductionItemStages
          item={item}
          busy={busy}
          onToggle={canTrack ? onAskStage : undefined}
        />
      </ProductionItemSection>
      <ProductionItemSection title="Відвантаження">
        <ProductionItemShipments
          item={item}
          busy={busy}
          onShip={canTrack ? onShip : undefined}
          onCancel={canTrack ? onCancelShipment : undefined}
        />
      </ProductionItemSection>
    </Stack>
  );
}
