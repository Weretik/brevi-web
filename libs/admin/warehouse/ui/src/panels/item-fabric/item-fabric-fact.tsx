import { factTotals, formatMeters, itemUsageRows } from '@admin/warehouse/model';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import { Button, Typography } from '@mui/material';

import { ItemFabricBlock } from './item-fabric-block';
import { ItemFabricComparisonTable } from './item-fabric-comparison-table';
import { ItemFabricUsageTable } from './item-fabric-usage-table';
import { SavedWriteOffs } from '../write-off/saved-write-offs';

import type { ItemFabric, ItemUsageRow } from '@admin/warehouse/model';

interface Props {
  fabric: ItemFabric;
  busy: boolean;
  onIssue?: () => void;
  onEditUsage?: (row: ItemUsageRow) => void;
  onCancelUsage?: (row: ItemUsageRow) => void;
  onReturn?: () => void;
}

/** «Факт»: what the item really used, against its plan and row by row. */
export function ItemFabricFact({
  fabric,
  busy,
  onIssue,
  onEditUsage,
  onCancelUsage,
  onReturn,
}: Props) {
  const rows = itemUsageRows(fabric);
  const { planned, unplanned } = factTotals(fabric);
  const hasPlan = fabric.plan.length > 0;
  const factState = [
    fabric.returned > 0 && `Повернено ${formatMeters(fabric.returned)}`,
    hasPlan && unplanned > 0 && `Ще ${formatMeters(unplanned)} тканин, яких немає в плані`,
  ].filter(Boolean);
  return (
    <ItemFabricBlock
      tone="success"
      title="Факт: списана тканина"
      total={formatMeters(hasPlan ? planned : unplanned)}
      state={rows.length > 0 ? factState.join(' · ') || 'Списано зі складу' : 'Ще не списано'}
      hint="Скільки тканини справді використали. Кожен запис одразу списує метри зі складу."
      actions={
        (onIssue || onReturn) && (
          <>
            {onIssue && (
              <Button
                size="small"
                variant="outlined"
                startIcon={<AddOutlinedIcon />}
                disabled={busy}
                onClick={onIssue}
              >
                Додати витрату
              </Button>
            )}
            {onReturn && (
              <Button size="small" disabled={busy} onClick={onReturn}>
                Повернути на склад
              </Button>
            )}
          </>
        )
      }
    >
      {rows.length > 0 && hasPlan && <ItemFabricComparisonTable fabric={fabric} />}
      <SavedWriteOffs issues={fabric.issues} />
      {rows.length > 0 && (
        <Typography variant="subtitle2" component="h4" sx={{ px: 2, pt: 2 }}>
          Записи списання
        </Typography>
      )}
      <ItemFabricUsageTable rows={rows} busy={busy} onEdit={onEditUsage} onCancel={onCancelUsage} />
    </ItemFabricBlock>
  );
}
