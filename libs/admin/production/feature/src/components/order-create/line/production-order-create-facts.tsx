import { formatSheetRate, NOT_SET } from '@admin/production/model';
import { Typography } from '@mui/material';

import type { ProductionQuoteDraftItem } from '@admin/production/model';

interface Props {
  item: ProductionQuoteDraftItem;
  optionId: number | null;
  seesSewingRate: boolean;
}

/** Season of the model and, for those who see it, the rate of the chosen fabric; a missing one reads «Не вказано». */
export function ProductionOrderCreateFacts({ item, optionId, seesSewingRate }: Props) {
  const option = item.options.find((x) => x.optionId === optionId) ?? null;
  const parts = [`Сезон: ${item.season ?? NOT_SET}`];
  if (seesSewingRate && option) parts.push(`Розцінка: ${formatSheetRate(option.sewingRate)}`);
  return (
    <Typography variant="body2" color="text.secondary">
      {parts.join(' · ')}
    </Typography>
  );
}
