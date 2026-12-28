import { fabricLayerLabels, writeOffPlan } from '@admin/warehouse/model';
import { Box, Typography } from '@mui/material';

import { WriteOffComparisonTable } from '../../panels/write-off/write-off-comparison-table';

import type { FabricStockFabric, ItemFabric, ItemIssueFormValues } from '@admin/warehouse/model';

interface Props {
  values: ItemIssueFormValues;
  card: ItemFabric;
  fabrics: readonly FabricStockFabric[];
}

/** What this write-off will show against the plan of its products, before «Списати» (WH-D78). */
export function WriteOffPreview({ values, card, fabrics }: Props) {
  const rows = writeOffPlan(values, card, fabrics);
  if (rows.length === 0) return null;
  return (
    <Box>
      <Typography variant="subtitle2" component="h4">
        Порівняння на {values.products.trim()} шт.
      </Typography>
      <WriteOffComparisonTable
        label="Порівняння цього списання з планом"
        rows={rows.map((x) => ({
          key: `${x.fabricCode}|${x.colorKey}|${x.layer}`,
          name: `${x.fabricCode} · ${x.color}${x.layer === 'Upper' ? '' : ` (${fabricLayerLabels[x.layer]})`}`,
          plan: x.plan,
          actual: x.actual,
          difference: x.difference,
        }))}
      />
    </Box>
  );
}
