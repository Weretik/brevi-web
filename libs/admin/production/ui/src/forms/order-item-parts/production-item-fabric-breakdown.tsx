import { fabricBreakdown, formatMeters } from '@admin/production/model';
import { Box, Typography } from '@mui/material';

import type { FabricNormValues, ProductionItemFormValues } from '@admin/production/model';

interface Props {
  norm: FabricNormValues | null;
  values: Pick<ProductionItemFormValues, 'quantity' | 'mainColor' | 'additionalColors'>;
}

/** «Плановий розхід тканини» per colour: the norm of each colour times the quantity. */
export function ProductionItemFabricBreakdown({ norm, values }: Props) {
  const breakdown = fabricBreakdown(norm, values);
  if (!breakdown || breakdown.total === null) {
    return (
      <Typography variant="body2" color="text.secondary">
        Плановий розхід тканини: немає норми для цієї моделі й кількості кольорів.
      </Typography>
    );
  }
  return (
    <Box aria-label="Плановий розхід тканини" role="group">
      <Typography variant="body2" sx={{ fontWeight: 600 }}>
        Плановий розхід тканини
      </Typography>
      {breakdown.rows.map((row) => (
        <Typography key={row.label} variant="body2" color="text.secondary">
          {row.label}:{' '}
          {row.perItem === null
            ? 'немає норми'
            : `${formatMeters(row.perItem)} × ${breakdown.quantity} = ${formatMeters(row.meters)}`}
        </Typography>
      ))}
      <Typography variant="body2" sx={{ fontWeight: 600 }}>
        Разом: {formatMeters(breakdown.total)}
      </Typography>
    </Box>
  );
}
