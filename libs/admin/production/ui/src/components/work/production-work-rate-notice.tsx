import { formatMoney } from '@admin/production/model';
import { Alert, Button } from '@mui/material';

import type { ProductionItemWorkCard } from '@admin/production/model';

interface Props {
  work: ProductionItemWorkCard;
  busy: boolean;
  onRecalculate?: () => void;
}

/**
 * Records paid at an old rate: the open months can move to the current rate on «Перерахувати»,
 * a closed month keeps what was paid. Nothing is shown while every record has the current rate.
 */
export function ProductionWorkRateNotice({ work, busy, onRecalculate }: Props) {
  if (work.staleRateRows === 0 && work.closedRateRows === 0) return null;
  const rate = work.sewingRate === null ? '' : ` ${formatMoney(work.sewingRate)}`;
  const closed =
    work.closedRateRows > 0
      ? ` У закритих місяцях ${work.closedRateRows} зап. лишаються за старою розцінкою.`
      : '';
  return (
    <Alert
      severity="warning"
      action={
        work.staleRateRows > 0 && onRecalculate ? (
          <Button color="inherit" size="small" disabled={busy} onClick={onRecalculate}>
            Перерахувати
          </Button>
        ) : undefined
      }
    >
      {work.staleRateRows > 0
        ? `${work.staleRateRows} зап. відкритих місяців оплачено не за поточною розцінкою${rate}.`
        : ''}
      {closed}
    </Alert>
  );
}
