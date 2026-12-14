import { formatMeters } from '@admin/warehouse/model';
import RefreshOutlinedIcon from '@mui/icons-material/RefreshOutlined';
import { Alert, Button, Stack, Typography } from '@mui/material';

import { ItemFabricIssueCard } from './item-fabric-issue-card';
import { ItemFabricPlanTable } from './item-fabric-plan-table';

import type { FabricIssue, ItemFabric } from '@admin/warehouse/model';

interface Props {
  fabric: ItemFabric;
  busy?: boolean;
  /** Absent: the person may not issue, or the order is closed. */
  onIssue?: () => void;
  onRefreshPlan?: () => void;
  onReverse?: (issue: FabricIssue) => void;
  /** «Повернути на склад»; absent when the person may not or nothing is left to return. */
  onReturn?: () => void;
}

/**
 * The fabric card of an item: the plan by part (saved at the first issue), what issues covered, and
 * the issues with plan and fact.
 */
export function ItemFabricCard({
  fabric,
  busy = false,
  onIssue,
  onRefreshPlan,
  onReverse,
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
          {fabric.issued > 0 && ` · видано ${formatMeters(fabric.issued)}`}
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
            <Button size="small" variant="outlined" disabled={busy} onClick={onIssue}>
              Видати тканину
            </Button>
          )}
        </Stack>
      </Stack>
      {!fabric.isOpen && (
        <Alert severity="info">Завдання вже не «Нове»: тканину на нього не видають.</Alert>
      )}
      {fabric.planMissing && <Alert severity="warning">{fabric.planMissing}</Alert>}
      {fabric.plan.length > 0 && <ItemFabricPlanTable plan={fabric.plan} />}
      {fabric.canIssue && (
        <Typography variant="caption" color="text.secondary">
          Списання не може перевищити залишок складу й потрапляє в «Рух тканини» як «На завдання Ц-
          {fabric.orderNumber}».
        </Typography>
      )}
      {fabric.issues.map((issue) => (
        <ItemFabricIssueCard key={issue.id} issue={issue} busy={busy} onReverse={onReverse} />
      ))}
    </Stack>
  );
}
