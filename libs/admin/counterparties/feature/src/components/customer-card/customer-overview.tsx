import { CustomerContacts } from '@admin/counterparties/ui';
import { CustomerLeads } from '@admin/leads/feature';
import { CardMetricStrip, CardSection } from '@admin/shared/ui';
import { Box, Stack } from '@mui/material';
import { useNavigate } from 'react-router-dom';

import { CustomerRecentQuotes } from './customer-recent-quotes';
import { CustomerRequisites } from './customer-requisites';
import { useCustomerOverview } from '../../hooks/customer-card/use-customer-overview';
import { CustomerDealBalance } from '../customer-finance/customer-deal-balance';
import { CustomerNames } from '../customer-names/customer-names';

import type { CustomerCardAccess } from '../../counterparties.routes';
import type { CustomerTab } from '../../hooks/customer-card/use-customer-tab';
import type { CustomerContact, CustomerDetail } from '@admin/counterparties/model';
import type { CardMetric } from '@admin/shared/ui';

interface Props {
  customer: CustomerDetail;
  access: CustomerCardAccess;
  from?: string;
  to?: string;
  canEditContacts: boolean;
  onEditContact: (contact?: CustomerContact) => void;
  onTab: (tab: CustomerTab) => void;
}

/**
 * «Огляд» of a client card (CARD-001): counts of the period, «Контакти» in the left column, «Взаєморозрахунки»
 * (правка 19.12 п.22), the latest КП, «Історія ліда» of a client that came from a lead (LEAD-003), «Юридичні особи та назви» (CP-004) and requisites.
 */
export function CustomerOverview(props: Props) {
  const { customer, access, from, to, canEditContacts, onEditContact, onTab } = props;
  const navigate = useNavigate();
  const overview = useCustomerOverview({ customerPublicId: customer.publicId, from, to, access });
  const metrics = (
    [
      access.quotes && {
        label: 'КП',
        value: overview.counts.quotes,
        onOpen: () => onTab('quotes'),
      },
      access.productionOrders && {
        label: 'Завдання в цех',
        value: overview.counts.orders,
        onOpen: () => onTab('orders'),
      },
      access.tasks && {
        label: 'Завдання менеджерам',
        value: overview.counts.tasks,
        onOpen: () => onTab('tasks'),
      },
      access.embroidery && {
        label: 'Розрахунки вишивки',
        value: overview.counts.embroidery,
        onOpen: () => onTab('embroidery'),
      },
    ] as (CardMetric | false)[]
  ).filter((metric): metric is CardMetric => !!metric);

  return (
    <Stack spacing={2}>
      {!!metrics.length && <CardMetricStrip metrics={metrics} />}
      {/* Правка 19.12 п.2: «Контакти» in the left column, seen without scrolling; first on a phone. */}
      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: '1fr', lg: 'minmax(320px, 1fr) minmax(0, 2fr)' },
          alignItems: 'start',
        }}
      >
        <Box sx={{ gridColumn: { lg: 1 }, gridRow: { lg: 1 }, minWidth: 0 }}>
          <CardSection title="Контакти">
            <CustomerContacts
              contacts={customer.contacts}
              canEdit={canEditContacts}
              onEdit={onEditContact}
            />
          </CardSection>
        </Box>
        <Stack spacing={2} sx={{ gridColumn: { lg: 2 }, gridRow: { lg: 1 }, minWidth: 0 }}>
          {access.deals && access.finance && (
            <CustomerDealBalance
              customerPublicId={customer.publicId}
              canEditReceivables={access.editReceivables}
            />
          )}
          {access.quotes && (
            <CustomerRecentQuotes
              quotes={overview.recentQuotes}
              loading={overview.quotesLoading}
              failed={overview.quotesFailed}
              onOpen={(quote) => navigate(`/crm/quotes/${quote.id}`)}
              onOpenAll={() => onTab('quotes')}
            />
          )}
          {access.leads && <CustomerLeads customerPublicId={customer.publicId} />}
          <CustomerNames customer={customer} canEdit={canEditContacts} />
          <CustomerRequisites customer={customer} />
        </Stack>
      </Box>
    </Stack>
  );
}
