import { fabricLayerLabels, formatDay } from '@admin/warehouse/model';
import { Box, Typography } from '@mui/material';

import { WriteOffComparisonTable } from './write-off-comparison-table';

import type { FabricIssue, ItemFabric } from '@admin/warehouse/model';

function nameOf(row: FabricIssue['comparison'][number], issue: FabricIssue) {
  const line = issue.lines.find(
    (x) =>
      x.purpose === 'Planned' &&
      x.planFabricCode === row.planFabricCode &&
      x.planColorKey === row.planColorKey,
  );
  const layer = line?.layer && line.layer !== 'Upper' ? ` (${fabricLayerLabels[line.layer]})` : '';
  return `${row.planFabricCode} · ${row.color}${layer}`;
}

/** Saved write-offs with their number of products, each against the plan of these products only (WH-D78). */
export function SavedWriteOffs({ issues }: Pick<ItemFabric, 'issues'>) {
  const known = issues.filter(
    (x) => !x.isReversed && x.usedProducts !== null && x.lines.some((line) => !line.isVoided),
  );
  if (known.length === 0) return null;
  return (
    <Box sx={{ pt: 2 }}>
      <Typography variant="subtitle2" component="h4" sx={{ px: 2 }}>
        План і факт кожного списання
      </Typography>
      {known.map((issue) => {
        const title = `${formatDay(issue.issuedOn)} · на ${issue.usedProducts} шт.`;
        return (
          <Box key={issue.id} sx={{ pt: 1 }}>
            <Typography variant="body2" sx={{ px: 2 }}>
              {title}
            </Typography>
            {issue.comparison.length > 0 ? (
              <WriteOffComparisonTable
                label={`Списання ${title}`}
                rows={issue.comparison.map((x) => ({
                  key: `${x.planFabricCode}|${x.planColorKey}`,
                  name: nameOf(x, issue),
                  plan: x.plan,
                  actual: x.actual,
                  difference: x.difference,
                }))}
              />
            ) : (
              <Typography variant="body2" color="text.secondary" sx={{ px: 2, pb: 1 }}>
                Планової тканини в цьому записі немає: порівнювати нічого.
              </Typography>
            )}
          </Box>
        );
      })}
    </Box>
  );
}
