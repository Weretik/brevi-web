import { useGetFinanceTransactionsQuery } from '@admin/accounting/data-access';
import { counterpartyFinanceParams, emptyCounterpartyFinancePeriod } from '@admin/accounting/model';
import { useGetDealsQuery } from '@admin/deals/data-access';
import { dealBalance } from '@admin/deals/model';

import type { DealBalance } from '@admin/deals/model';

const uah = 'UAH';

type Totals = readonly { currency: string; incomeMinor: number; expenseMinor: number }[];

/** Money received from the client in UAH minus money returned to the client (refunds). */
function receivedMinor(totals: Totals | undefined) {
  const total = totals?.find((row) => row.currency === uah);
  return (total?.incomeMinor ?? 0) - (total?.expenseMinor ?? 0);
}

/**
 * «Взаєморозрахунки» of a client card (правка 19.12 п.8, п.22): how many deals and their sum in UAH
 * against the money actually received from the client in both ledgers (current and «Домашня
 * бухгалтерія»), minus refunds. An invoice is not a payment: only bank and cash movements count,
 * void ones never. Undefined while any part is loading or failed, so a half-known debt is never shown.
 */
export function useCustomerDealBalance(customerPublicId: string): {
  balance: DealBalance | undefined;
  failed: boolean;
} {
  const deals = useGetDealsQuery({ customerId: customerPublicId, page: 1, pageSize: 1 });
  const current = useGetFinanceTransactionsQuery(
    counterpartyFinanceParams(
      'Client',
      customerPublicId,
      'Current',
      emptyCounterpartyFinancePeriod,
      1,
    ),
  );
  const archive = useGetFinanceTransactionsQuery(
    counterpartyFinanceParams(
      'Client',
      customerPublicId,
      'LegacyArchive',
      emptyCounterpartyFinancePeriod,
      1,
    ),
  );
  const failed = Boolean(deals.error || current.error || archive.error);
  if (failed || !deals.data || !current.data || !archive.data)
    return { balance: undefined, failed };
  const paid = (receivedMinor(current.data.totals) + receivedMinor(archive.data.totals)) / 100;
  return { balance: dealBalance(deals.data.totals, paid, uah), failed };
}
