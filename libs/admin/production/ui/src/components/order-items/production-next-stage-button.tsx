import { nextItemStage, productionStageLabels } from '@admin/production/model';
import { Button } from '@mui/material';

import type { ProductionItem, ProductionStage } from '@admin/production/model';

interface Props {
  item: ProductionItem;
  busy: boolean;
  onSelect: (stage: ProductionStage) => void;
}

/** The next step of an item as an action: «Далі: Крій», or «Завершити» before the last stage; nothing at the end. */
export function ProductionNextStageButton({ item, busy, onSelect }: Props) {
  const next = nextItemStage(item);
  if (!next) return null;
  const label = next === 'Complete' ? 'Завершити' : `Далі: ${productionStageLabels[next]}`;
  return (
    <Button
      size="small"
      variant="outlined"
      disabled={busy}
      aria-label={`${label}, позиція ${item.position}: ${item.modelName}`}
      onClick={(event) => {
        // The row around the button chooses the item.
        event.stopPropagation();
        onSelect(next);
      }}
    >
      {label}
    </Button>
  );
}
