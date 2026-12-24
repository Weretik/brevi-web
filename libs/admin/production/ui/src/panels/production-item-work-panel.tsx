import { formatMoney } from '@admin/production/model';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import { Alert, Button, Stack, Typography } from '@mui/material';

import { ProductionWorkMonthTotals } from '../components/order-items/production-work-month-totals';
import { ProductionWorkOverPlanNotice } from '../components/work/production-work-over-plan-notice';
import { ProductionWorkRateNotice } from '../components/work/production-work-rate-notice';
import { ProductionWorkTable } from '../tables/work/production-work-table';

import type { ProductionItemWorkCard, ProductionWork } from '@admin/production/model';

interface Props {
  work: ProductionItemWorkCard;
  busy?: boolean;
  /** The person sees the sewing rate, so the salary of each record and of each month. */
  withPay?: boolean;
  onRecord?: () => void;
  onVoid?: (row: ProductionWork) => void;
  /** Moves the open-month records to the current rate; absent when the person may not. */
  onRecalculate?: () => void;
}

/** «Робота» of an item: pieces sewn and cut, who did it, the salary by record and by month. */
export function ProductionItemWorkPanel({
  work,
  busy = false,
  withPay = false,
  onRecord,
  onVoid,
  onRecalculate,
}: Props) {
  return (
    <Stack sx={{ gap: 1.5 }}>
      <Stack direction="row" sx={{ gap: 1, alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="body2" color="text.secondary">
          Пошито {work.sewn} з {work.quantity} · покроєно {work.cut} з {work.quantity}
          {withPay && work.sewingRate !== null && ` · розцінка ${formatMoney(work.sewingRate)}`}
        </Typography>
        {onRecord && (
          <Button
            size="small"
            variant="outlined"
            startIcon={<AddOutlinedIcon />}
            disabled={busy}
            onClick={onRecord}
          >
            Додати роботу
          </Button>
        )}
      </Stack>
      {work.cannotRecord && work.sewingRate === null && (
        <Alert severity="warning">{work.cannotRecord}</Alert>
      )}
      <ProductionWorkOverPlanNotice work={work} />
      {withPay && (
        <ProductionWorkRateNotice work={work} busy={busy} onRecalculate={onRecalculate} />
      )}
      <ProductionWorkTable
        rows={work.rows}
        busy={busy}
        layout="item"
        withPay={withPay}
        onVoid={onVoid}
      />
      <ProductionWorkMonthTotals rows={work.rows} withPay={withPay} />
    </Stack>
  );
}
