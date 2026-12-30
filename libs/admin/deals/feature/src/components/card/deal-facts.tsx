import { formatDealDate, formatDealTime } from '@admin/deals/model';
import { ReferenceDetailsList, ReferenceFormSection } from '@admin/references/ui';
import { Box, Stack, Typography } from '@mui/material';

import { DealCustomerCell } from '../list/deal-customer-cell';

import type { DealDetail } from '@admin/deals/model';

/** R-08: who the deal is for and its dates, each in its own block, read only. */
export function DealFacts({ deal }: { deal: DealDetail }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
      <ReferenceFormSection title="Клієнт і відповідальний">
        <Stack sx={{ gap: 0.25 }}>
          <Typography variant="overline" color="text.secondary">
            Клієнт
          </Typography>
          <DealCustomerCell customerId={deal.customerId} customerName={deal.customerName} />
        </Stack>
        <ReferenceDetailsList
          items={[
            {
              label: 'Юрособа',
              value: [deal.legalEntityName, deal.legalEntityTaxCode].filter(Boolean).join(' · '),
            },
            { label: 'Відповідальний', value: deal.responsibleName },
          ]}
        />
      </ReferenceFormSection>
      <ReferenceFormSection title="Дати">
        <ReferenceDetailsList
          items={[
            { label: 'Створено', value: formatDealTime(deal.openedAt), mono: true },
            {
              label: 'Передоплата',
              value: deal.prepaidOn ? formatDealDate(deal.prepaidOn) : null,
              mono: true,
            },
            {
              label: 'Закрито',
              value: deal.closedAt ? formatDealTime(deal.closedAt) : null,
              mono: true,
            },
            { label: 'Оновлено в Brevi', value: formatDealTime(deal.updatedAt), mono: true },
            {
              label: '№ у KeepinCRM',
              value: deal.keepinCrmAgreementId?.toString() ?? null,
              mono: true,
            },
          ]}
        />
      </ReferenceFormSection>
    </Box>
  );
}
