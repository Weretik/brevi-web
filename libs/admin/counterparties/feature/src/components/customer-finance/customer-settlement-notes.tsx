import { formatLedgerDate, formatMinor } from '@admin/accounting/model';
import { Alert, Typography } from '@mui/material';

import type { CustomerSettlement } from '@admin/accounting/model';

/**
 * What «Взаєморозрахунки» counted (REC-001): from which date, the deals left out before it and the
 * opening balance's comment. Without a start date a warning says everything is counted.
 */
export function CustomerSettlementNotes({ settlement }: { settlement: CustomerSettlement }) {
  const { startDate, openingBalance, leftOutDealCount, leftOutDealsMinor } = settlement;
  if (!startDate)
    return (
      <Alert severity="warning" sx={{ mt: 1.5 }}>
        Дату початку обліку боргів не задано: рахуються всі угоди й оплати, також старі з KeepinCRM.
        Дату задає директор.
      </Alert>
    );
  const date = formatLedgerDate(startDate);
  return (
    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
      Рахуються угоди (крім провалених) та фактичні оплати з {date}, з урахуванням повернень.
      Виставлений, але не оплачений рахунок оплатою не вважається.
      {leftOutDealCount > 0 &&
        ` Угоди до ${date} у розрахунок не входять: ${leftOutDealCount} на ${formatMinor(leftOutDealsMinor)}.`}
      {openingBalance.comment && ` Початковий борг: ${openingBalance.comment}.`}
    </Typography>
  );
}
