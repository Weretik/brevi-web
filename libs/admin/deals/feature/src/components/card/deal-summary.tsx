import { dealResultLabel, formatDealMoney } from '@admin/deals/model';
import { Chip, Paper, Stack, Typography } from '@mui/material';

import type { DealDetail } from '@admin/deals/model';

const mono = { fontFamily: 'var(--admin-font-mono)', fontVariantNumeric: 'tabular-nums' };

/** The head of the deal card: the sum large, the stage and the funnel beside it. */
export function DealSummary({ deal }: { deal: DealDetail }) {
  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{ gap: 2, justifyContent: 'space-between', alignItems: { sm: 'center' } }}
      >
        <Stack sx={{ gap: 0.25 }}>
          <Typography variant="overline" color="text.secondary">
            Сума
          </Typography>
          <Typography component="p" variant="h4" sx={mono}>
            {formatDealMoney(deal.total, deal.currency)}
          </Typography>
        </Stack>
        <Stack sx={{ gap: 0.5, alignItems: { sm: 'flex-end' } }}>
          {deal.stageName && <Chip label={deal.stageName} />}
          {deal.funnelName && (
            <Typography variant="body2" color="text.secondary">
              Воронка «{deal.funnelName}»
            </Typography>
          )}
          {deal.result && (
            <Typography variant="body2" color="text.secondary">
              Результат: {dealResultLabel(deal.result)}
            </Typography>
          )}
        </Stack>
      </Stack>
    </Paper>
  );
}
