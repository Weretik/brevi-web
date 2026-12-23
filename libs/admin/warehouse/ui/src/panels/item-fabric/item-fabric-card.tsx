import { formatMeters, itemUsageRows } from '@admin/warehouse/model';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import ArrowDownwardOutlinedIcon from '@mui/icons-material/ArrowDownwardOutlined';
import RefreshOutlinedIcon from '@mui/icons-material/RefreshOutlined';
import { Alert, Button, Stack, Typography } from '@mui/material';

import { ItemFabricBlock } from './item-fabric-block';
import { ItemFabricComparisonTable } from './item-fabric-comparison-table';
import { ItemFabricPlanTable } from './item-fabric-plan-table';
import { ItemFabricUsageTable } from './item-fabric-usage-table';

import type { ItemFabric, ItemUsageRow } from '@admin/warehouse/model';

interface Props {
  fabric: ItemFabric;
  busy?: boolean;
  /** «Додати витрату»; absent when the person may not change the stock, or the order is closed. */
  onIssue?: () => void;
  /** «Перенести план у витрату»; absent also when nothing of the plan is left to write off. */
  onTransferPlan?: () => void;
  onRefreshPlan?: () => void;
  /** «Виправити» and «Скасувати» of a row of «Фактична витрата». */
  onEditUsage?: (row: ItemUsageRow) => void;
  onCancelUsage?: (row: ItemUsageRow) => void;
  /** «Повернути на склад»; absent when the person may not or nothing is left to return. */
  onReturn?: () => void;
}

const sum = (values: number[]) => Math.round(values.reduce((a, b) => a + b, 0) * 100) / 100;

/**
 * The fabric card of an item as two equal blocks: «План», what is booked by the norm, and «Факт», what
 * was really written off (WH-D69), which never changes the plan.
 */
export function ItemFabricCard({
  fabric,
  busy = false,
  onIssue,
  onTransferPlan,
  onRefreshPlan,
  onEditUsage,
  onCancelUsage,
  onReturn,
}: Props) {
  const rows = itemUsageRows(fabric);
  const planned = sum(fabric.plan.map((x) => x.planned));
  const reserved = sum(fabric.plan.map((x) => x.reserved));
  const planState = reserved > 0 ? `Заброньовано ${formatMeters(reserved)}` : 'Броні немає';
  const factState =
    fabric.returned > 0 ? `Повернено ${formatMeters(fabric.returned)}` : 'Списано зі складу';
  return (
    <Stack sx={{ gap: 2 }}>
      <Typography variant="body2" color="text.secondary">
        {fabric.fabricCode
          ? `${fabric.fabricCode} · ${fabric.fabricName ?? ''}`
          : 'Тканина не вказана'}{' '}
        · {fabric.quantity} шт.
        {fabric.planVersion > 0 && ` · збережений план, версія ${fabric.planVersion}`}
      </Typography>
      {!fabric.isOpen && (
        <Alert severity="info">
          Завдання вже не «Нове»: фактичну витрату на нього не записують.
        </Alert>
      )}
      <ItemFabricBlock
        tone="info"
        title="План: запланована тканина"
        total={fabric.plan.length > 0 ? formatMeters(planned) : '—'}
        state={planState}
        hint="Скільки тканини має піти за нормою. План лише бронює тканину, зі складу нічого не списує."
        actions={
          (onTransferPlan || (onRefreshPlan && fabric.planVersion > 0)) && (
            <>
              {onTransferPlan && (
                <Button
                  size="small"
                  variant="contained"
                  startIcon={<ArrowDownwardOutlinedIcon />}
                  disabled={busy}
                  onClick={onTransferPlan}
                >
                  Перенести план у витрату
                </Button>
              )}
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
            </>
          )
        }
      >
        {fabric.planMissing && <Alert severity="warning">{fabric.planMissing}</Alert>}
        {fabric.plan.length > 0 && <ItemFabricPlanTable plan={fabric.plan} />}
      </ItemFabricBlock>
      <ItemFabricBlock
        tone="success"
        title="Факт: списана тканина"
        total={formatMeters(sum([fabric.issued, -fabric.returned]))}
        state={rows.length > 0 ? factState : 'Ще не списано'}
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
        {rows.length > 0 && fabric.plan.length > 0 && <ItemFabricComparisonTable fabric={fabric} />}
        {rows.length > 0 && (
          <Typography variant="subtitle2" component="h4" sx={{ px: 2, pt: 2 }}>
            Записи списання
          </Typography>
        )}
        <ItemFabricUsageTable
          rows={rows}
          busy={busy}
          onEdit={onEditUsage}
          onCancel={onCancelUsage}
        />
      </ItemFabricBlock>
    </Stack>
  );
}
