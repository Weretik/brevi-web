import { formatMeters } from '@admin/production/model';
import { Typography } from '@mui/material';

import type { ItemFabricSummary } from '@admin/production/model';

interface Props {
  summary: ItemFabricSummary;
  /** «Верх», «Підкладка»…; named only when the plan has several layers. */
  layerLabels: Readonly<Record<string, string>>;
}

/** «Тканина план/факт» of an item row, a line per layer; red with the overrun above the plan. */
export function ItemFabricCell({ summary: { layers, unplanned }, layerLabels }: Props) {
  return (
    <>
      {layers.map(({ layer, plan, fact, overuse }) => (
        <div key={layer}>
          <Typography
            variant="body2"
            component="div"
            sx={overuse > 0 ? { color: 'error.main', fontWeight: 600 } : undefined}
          >
            {layers.length > 1 && `${layerLabels[layer] ?? layer}: `}
            {formatMeters(plan)} / {fact === null ? '—' : formatMeters(fact)}
          </Typography>
          {overuse > 0 && (
            <Typography variant="caption" color="error" component="div">
              перевитрата {formatMeters(overuse)}
            </Typography>
          )}
        </div>
      ))}
      {unplanned > 0 && (
        <Typography variant="caption" color="text.secondary" component="div">
          ще {formatMeters(unplanned)} не за планом
        </Typography>
      )}
    </>
  );
}
