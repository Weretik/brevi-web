import { CounterpartyFinance } from '@admin/accounting/feature';
import { Stack } from '@mui/material';

import { CustomerDealBalance } from './customer-deal-balance';

interface Props {
  customerPublicId: string;
  /** The user may open «Угоди»: only then the deals are counted against the payments. */
  canSeeDeals: boolean;
  /** «Борги клієнтів» (edit), the director: the start date and the client's opening debt. */
  canEditReceivables: boolean;
}

/** «Фінанси» of a client card: deals against payments, then the money movements with the client. */
export function CustomerFinanceTab({ customerPublicId, canSeeDeals, canEditReceivables }: Props) {
  return (
    <Stack spacing={2}>
      {canSeeDeals && (
        <CustomerDealBalance
          customerPublicId={customerPublicId}
          canEditReceivables={canEditReceivables}
        />
      )}
      <CounterpartyFinance kind="Client" id={customerPublicId} />
    </Stack>
  );
}
