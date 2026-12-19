import { customerSettlementVerdict } from '@admin/counterparties/model';
import { formatDealMoney } from '@admin/deals/model';
import { CardSection } from '@admin/shared/ui';
import { Alert, Box, Skeleton, Stack, Typography, alpha } from '@mui/material';

import { useCustomerDealBalance } from '../../hooks/customer-card/use-customer-deal-balance';

import type { Theme } from '@mui/material';

const money = (value: number) => formatDealMoney(value, 'UAH');

/** A contrast strip for a debt or an overpayment; a settled client stays plain (no «all OK» badge). */
const tones = {
  debt: {
    bgcolor: (theme: Theme) => alpha(theme.palette.error.main, 0.08),
    color: 'error.dark',
    borderColor: 'error.light',
  },
  overpaid: {
    bgcolor: (theme: Theme) => alpha(theme.palette.warning.main, 0.1),
    color: 'warning.dark',
    borderColor: 'warning.light',
  },
  settled: { bgcolor: 'transparent', color: 'text.secondary', borderColor: 'divider' },
} as const;

function Amount({ label, value }: { label: string; value: number | undefined }) {
  return (
    <Box sx={{ minWidth: 140 }}>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="h6" component="p">
        {value === undefined ? <Skeleton width={110} /> : money(value)}
      </Typography>
    </Box>
  );
}

/**
 * «Взаєморозрахунки» (правка 19.12 п.22): the deals' sum, what the client actually paid (refunds
 * taken off) and the remainder, with the verdict in words, so nobody counts by hand.
 */
export function CustomerDealBalance({ customerPublicId }: { customerPublicId: string }) {
  const { balance, failed } = useCustomerDealBalance(customerPublicId);
  if (failed)
    return (
      <Alert severity="error">
        Не вдалося порахувати взаєморозрахунки: угоди або оплати клієнта.
      </Alert>
    );
  const verdict = balance && customerSettlementVerdict(balance.debt, money);
  return (
    <CardSection title="Взаєморозрахунки">
      <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 3, mb: 1.5 }}>
        <Amount
          label={`Сума угод${balance ? ` (${balance.count})` : ''}`}
          value={balance?.amount}
        />
        <Amount label="Фактично оплачено" value={balance?.paid} />
        <Amount label="Залишок" value={balance?.debt} />
      </Stack>
      {verdict ? (
        <Box
          role="status"
          sx={{ ...tones[verdict.tone], border: 1, borderRadius: 1, px: 1.5, py: 1 }}
        >
          <Typography sx={{ fontWeight: 700 }}>{verdict.text}</Typography>
        </Box>
      ) : (
        <Skeleton height={40} />
      )}
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
        Залишок = сума угод мінус фактичні оплати з урахуванням повернень. Виставлений, але не
        оплачений рахунок оплатою не вважається.
      </Typography>
    </CardSection>
  );
}
