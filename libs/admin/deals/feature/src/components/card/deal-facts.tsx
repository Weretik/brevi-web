import { formatDealMoney, formatDealTime } from '@admin/deals/model';
import { Box, Stack, Typography } from '@mui/material';

import { DealCustomerCell } from '../list/deal-customer-cell';

import type { DealDetail } from '@admin/deals/model';
import type { ReactNode } from 'react';

const mono = { fontFamily: 'var(--admin-font-mono)', fontVariantNumeric: 'tabular-nums' };

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Stack sx={{ gap: 0.25, minWidth: 0 }}>
      <Typography variant="overline" color="text.secondary">
        {label}
      </Typography>
      {children}
    </Stack>
  );
}

function Text({ value, mono: isMono = false }: { value: string | null; mono?: boolean }) {
  return (
    <Typography variant="body2" sx={isMono ? mono : undefined}>
      {value ?? '—'}
    </Typography>
  );
}

/** R-08: every field of a deal, read only. */
export function DealFacts({ deal }: { deal: DealDetail }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
      <Fact label="Клієнт">
        <DealCustomerCell customerId={deal.customerId} customerName={deal.customerName} />
      </Fact>
      <Fact label="Відповідальний">
        <Text value={deal.responsibleName} />
      </Fact>
      <Fact label="Воронка">
        <Text value={deal.funnelName} />
      </Fact>
      <Fact label="Стадія">
        <Text value={deal.stageName} />
      </Fact>
      <Fact label="Сума">
        <Text value={formatDealMoney(deal.total, deal.currency)} mono />
      </Fact>
      <Fact label="Результат">
        <Text value={deal.result} />
      </Fact>
      <Fact label="Створено">
        <Text value={formatDealTime(deal.openedAt)} mono />
      </Fact>
      <Fact label="Закрито">
        <Text value={deal.closedAt ? formatDealTime(deal.closedAt) : null} mono />
      </Fact>
      <Fact label="№ у KeepinCRM">
        <Text value={deal.keepinCrmAgreementId?.toString() ?? null} mono />
      </Fact>
      <Fact label="Оновлено в Brevi">
        <Text value={formatDealTime(deal.updatedAt)} mono />
      </Fact>
    </Box>
  );
}
