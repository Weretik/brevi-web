import { useGetFinanceTransactionsQuery } from '@admin/accounting/data-access';
import { counterpartyFinanceParams, emptyCounterpartyFinancePeriod } from '@admin/accounting/model';
import { useGetDealsQuery } from '@admin/deals/data-access';
import { dealBalance } from '@admin/deals/model';

import type { DealBalance } from '@admin/deals/model';

const uah = 'UAH';

function incomeMinor(totals: readonly { currency: string; incomeMinor: number }[] | undefined) {
  return totals?.find((total) => total.currency === uah)?.incomeMinor ?? 0;
}

/**
 * «Фінанси» of a client card (правка 19.12): how many deals and their sum in UAH against the money
 * received from the client in both ledgers (current and «Домашня бухгалтерія»). Undefined while any
 * part is loading or failed, so a half-known debt is never shown.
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
  const paid = (incomeMinor(current.data.totals) + incomeMinor(archive.data.totals)) / 100;
  return { balance: dealBalance(deals.data.totals, paid, uah), failed };
}
