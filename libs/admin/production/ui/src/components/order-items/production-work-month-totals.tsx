import { workMonthTotals, workMonthTotalsText } from '@admin/production/model';
import { Typography } from '@mui/material';

import type { ProductionWork } from '@admin/production/model';

interface Props {
  rows: readonly ProductionWork[];
  /** Salary per month for those who see the rate, pieces for the rest. */
  withPay: boolean;
}

/** «За місяцями: жовтень 261,62 · листопад 392,43» under the work table; nothing without live records. */
export function ProductionWorkMonthTotals({ rows, withPay }: Props) {
  const totals = workMonthTotals(rows);
  if (totals.length === 0) return null;
  return (
    <Typography variant="body2" sx={{ fontFamily: 'var(--admin-font-mono)' }}>
      <Typography component="span" variant="body2" color="text.secondary">
        {withPay ? 'ЗП за місяцями: ' : 'За місяцями: '}
      </Typography>
      {workMonthTotalsText(totals, withPay)}
    </Typography>
  );
}
