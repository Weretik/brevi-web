import { itemStageSteps, productionStageLabels } from '@admin/production/model';
import CheckIcon from '@mui/icons-material/Check';
import { Chip, Stack } from '@mui/material';

import type { ProductionItem, ProductionStage } from '@admin/production/model';

interface Props {
  item: Pick<ProductionItem, 'modelName' | 'stages' | 'currentStage' | 'applications'>;
  /** Absent: the person only sees the stages. */
  onSelect?: (stage: ProductionStage) => void;
  busy?: boolean;
}

/**
 * The stage bar of an item in workshop order: the current stage is orange, the ticked ones have a check mark. The
 * head of the workshop clicks any stage, forward or back. «Нове» is where an item starts, not a stage, and
 * «Нанесення» is left out of an item without applications.
 */
export function ProductionItemStages({ item, onSelect, busy = false }: Props) {
  return (
    <Stack
      direction="row"
      role="group"
      aria-label={`Етапи: ${item.modelName}`}
      sx={{ flexWrap: 'wrap', gap: 0.75 }}
    >
      {itemStageSteps(item).map((stage) => {
        const ticked = item.stages.includes(stage);
        const current = stage === item.currentStage;
        return (
          <Chip
            key={stage}
            label={productionStageLabels[stage]}
            color={current ? 'primary' : 'default'}
            variant={ticked ? 'filled' : 'outlined'}
            icon={ticked ? <CheckIcon /> : undefined}
            disabled={busy}
            aria-current={current ? 'step' : undefined}
            aria-pressed={onSelect ? ticked : undefined}
            onClick={onSelect ? () => onSelect(stage) : undefined}
            sx={ticked ? undefined : { color: 'text.secondary' }}
          />
        );
      })}
    </Stack>
  );
}
