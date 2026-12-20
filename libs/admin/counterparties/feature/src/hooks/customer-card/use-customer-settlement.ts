import { useGetCustomerSettlementQuery } from '@admin/accounting/data-access';

import type { CustomerSettlement } from '@admin/accounting/model';

/**
 * «Взаєморозрахунки» of a client card (REC-001), counted by the server: UAH deals without failed
 * ones and payments (refunds taken off, both ledgers) from the start date, plus the opening
 * balance. Fetched again on every visit, so a deal changed on «Угоди» shows at once.
 */
export function useCustomerSettlement(customerPublicId: string): {
  settlement: CustomerSettlement | undefined;
  failed: boolean;
} {
  const query = useGetCustomerSettlementQuery(customerPublicId, {
    refetchOnMountOrArgChange: true,
  });
  return { settlement: query.data, failed: Boolean(query.error) };
}
