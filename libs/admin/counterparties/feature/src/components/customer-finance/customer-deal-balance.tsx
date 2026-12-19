import { formatDealMoney } from '@admin/deals/model';
import { CardMetricStrip } from '@admin/shared/ui';
import { Alert } from '@mui/material';

import { useCustomerDealBalance } from '../../hooks/customer-card/use-customer-deal-balance';

import type { CardMetric } from '@admin/shared/ui';

/** Deals against payments of a client (правка 19.12): count, sum, paid and the debt or overpayment. */
export function CustomerDealBalance({ customerPublicId }: { customerPublicId: string }) {
  const { balance, failed } = useCustomerDealBalance(customerPublicId);
  if (failed) return <Alert severity="error">Не вдалося порахувати угоди й оплати клієнта.</Alert>;
  const money = (value: number | undefined) =>
    value === undefined ? undefined : formatDealMoney(value, 'UAH');
  const overpaid = balance !== undefined && balance.debt < 0;
  const metrics: CardMetric[] = [
    { label: 'Угод', value: balance?.count },
    { label: 'Сума угод', value: money(balance?.amount) },
    { label: 'Оплачено', value: money(balance?.paid) },
    {
      label: overpaid ? 'Переплата' : 'Борг',
      value: money(balance === undefined ? undefined : Math.abs(balance.debt)),
      note: 'сума угод мінус оплати',
      tone: balance !== undefined && balance.debt > 0 ? 'error' : undefined,
    },
  ];
  return <CardMetricStrip metrics={metrics} />;
}
