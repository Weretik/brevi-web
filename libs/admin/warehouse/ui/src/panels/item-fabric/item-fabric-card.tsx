import { formatMeters, itemUsageRows } from '@admin/warehouse/model';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import RefreshOutlinedIcon from '@mui/icons-material/RefreshOutlined';
import { Alert, Button, Stack, Typography } from '@mui/material';

import { ItemFabricPlanTable } from './item-fabric-plan-table';
import { ItemFabricUsageTable } from './item-fabric-usage-table';

import type { ItemFabric, ItemUsageRow } from '@admin/warehouse/model';

interface Props {
  fabric: ItemFabric;
  busy?: boolean;
  /** «Додати витрату»; absent when the person may not change the stock, or the order is closed. */
  onIssue?: () => void;
  onRefreshPlan?: () => void;
  /** «Виправити» and «Скасувати» of a row of «Фактична витрата». */
  onEditUsage?: (row: ItemUsageRow) => void;
  onCancelUsage?: (row: ItemUsageRow) => void;
  /** «Повернути на склад»; absent when the person may not or nothing is left to return. */
  onReturn?: () => void;
}

/**
 * The fabric card of an item: the plan by part, which «Фактична витрата» never changes, and the rows
 * of what the item really used (WH-D69).
 */
export function ItemFabricCard({
  fabric,
  busy = false,
  onIssue,
  onRefreshPlan,
  onEditUsage,
  onCancelUsage,
  onReturn,
}: Props) {
  return (
    <Stack sx={{ gap: 1.5 }}>
      <Stack
        direction="row"
        sx={{ gap: 1, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}
      >
        <Typography variant="body2" color="text.secondary">
          {fabric.fabricCode
            ? `${fabric.fabricCode} · ${fabric.fabricName ?? ''}`
            : 'Тканина не вказана'}{' '}
          · {fabric.quantity} шт.
          {fabric.issued > 0 && ` · використано ${formatMeters(fabric.issued)}`}
          {fabric.returned > 0 && ` · повернено ${formatMeters(fabric.returned)}`}
          {fabric.planVersion > 0 && ` · збережений план, версія ${fabric.planVersion}`}
        </Typography>
        <Stack direction="row" sx={{ gap: 1 }}>
          {onRefreshPlan && fabric.planVersion > 0 && (
            <Button
              size="small"
              startIcon={<RefreshOutlinedIcon />}
              disabled={busy}
              onClick={onRefreshPlan}
            >
              Оновити план
            </Button>
          )}
          {onReturn && (
            <Button size="small" disabled={busy} onClick={onReturn}>
              Повернути на склад
            </Button>
          )}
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
        </Stack>
      </Stack>
      {!fabric.isOpen && (
        <Alert severity="info">
          Завдання вже не «Нове»: фактичну витрату на нього не записують.
        </Alert>
      )}
      {fabric.planMissing && <Alert severity="warning">{fabric.planMissing}</Alert>}
      {fabric.plan.length > 0 && <ItemFabricPlanTable plan={fabric.plan} />}
      <Typography variant="subtitle2" component="h3">
        Фактична витрата
      </Typography>
      {fabric.canIssue && (
        <Typography variant="caption" color="text.secondary">
          Кожен рядок одразу списує тканину зі складу в «Рух тканини» як «На завдання Ц-
          {fabric.orderNumber}». План не змінюється. Списання не може перевищити залишок.
        </Typography>
      )}
      <ItemFabricUsageTable
        rows={itemUsageRows(fabric)}
        busy={busy}
        onEdit={onEditUsage}
        onCancel={onCancelUsage}
      />
    </Stack>
  );
}
