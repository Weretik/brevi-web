import { useCardPeriod } from '@admin/shared/routing';
import { CardPeriodFilter } from '@admin/shared/ui';
import { Alert, Box, Button, CircularProgress, Stack, Typography } from '@mui/material';
import { useState } from 'react';

import { CustomerTabContent } from './customer-tab-content';
import { UnsavedClientDialog } from '../../components/changes/unsaved-client-dialog';
import { CustomerCardDialogs } from '../../components/customer-card/customer-card-dialogs';
import { CustomerCardHeader } from '../../components/customer-card/customer-card-header';
import { CustomerCardTabs } from '../../components/customer-card/customer-card-tabs';
import { CustomerOverview } from '../../components/customer-card/customer-overview';
import { customerError } from '../../errors/customer-error';
import { useCustomerTab } from '../../hooks/customer-card/use-customer-tab';
import { useCustomerDetail } from '../../hooks/customers/use-customer-detail';
import { counterpartiesTabPath } from '../../model/counterparty-paths';

import type { CustomerCardAccess } from '../../counterparties.routes';
import type { CustomerTab } from '../../hooks/customer-card/use-customer-tab';

/** Tabs without the card period, with the line shown instead of the period filter. */
const allTime: Partial<Record<CustomerTab, string>> = {
  deals: '«Угоди» показано за весь час.',
  calls: '«Дзвінки» показано за весь час.',
  finance: '«Фінанси» мають свій період у фільтрах нижче.',
  notes: '«Нотатки» показано за весь час.',
  history: '«Історія змін» показано за весь час.',
};

const noAccess: CustomerCardAccess = {
  quotes: false,
  productionOrders: false,
  tasks: false,
  embroidery: false,
  finance: false,
  deals: false,
  calls: false,
};

/**
 * Client card (CARD-001, concept «Огляд і вкладки»): header, one period for every tab, «Огляд» and
 * the full lists of everything linked to the client, 20 rows per page. Editing opens the side panel.
 */
export default function CustomerDetailPage({ access = noAccess }: { access?: CustomerCardAccess }) {
  const detail = useCustomerDetail();
  const { query, customer, navigate, blocker, refresh } = detail;
  const { tab, tabs, setTab } = useCustomerTab(access);
  const { period, setPeriod, from, to } = useCardPeriod();
  const [editing, setEditing] = useState(false);
  const busy = detail.pending || !!detail.contact || detail.merge;

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      {(query.isLoading || (!customer && query.isFetching)) && (
        <CircularProgress aria-label="Завантаження клієнта" />
      )}
      {query.error && (
        <Alert severity="error" action={<Button onClick={() => void refresh()}>Повторити</Button>}>
          {customerError(query.error)}
        </Alert>
      )}
      {!query.error && customer && (
        <Stack spacing={2.5}>
          <CustomerCardHeader
            customer={customer}
            canCreateQuote={access.quotes}
            busy={busy}
            onBack={() => navigate(counterpartiesTabPath('clients'))}
            onEdit={() => setEditing(true)}
            onMerge={() => detail.setMerge(true)}
            onNewQuote={() =>
              navigate('/crm/quotes/new', {
                state: {
                  prefill: {
                    internalName: customer.displayName,
                    companyName: customer.legalName ?? customer.displayName,
                    recipientName: customer.contactName ?? '',
                    customerPublicId: customer.publicId,
                  },
                },
              })
            }
          />
          {detail.saved && (
            <Alert severity="success" onClose={() => detail.setSaved(false)}>
              Клієнта збережено.
            </Alert>
          )}
          {allTime[tab] ? (
            <Typography variant="body2" color="text.secondary">
              {allTime[tab]}
            </Typography>
          ) : (
            <CardPeriodFilter value={period} onChange={setPeriod} />
          )}
          <CustomerCardTabs tab={tab} tabs={tabs} onChange={setTab} />
          {tab === 'overview' && (
            <CustomerOverview
              customer={customer}
              access={access}
              from={from}
              to={to}
              canEditContacts={customer.canEdit && !busy}
              onEditContact={(value) => detail.setContact({ value })}
              onTab={setTab}
            />
          )}
<<<<<<< HEAD
          <CustomerTabContent tab={tab} customerPublicId={customer.publicId} from={from} to={to} />
=======
          {tab === 'quotes' && (
            <CustomerQuotes customerPublicId={customer.publicId} from={from} to={to} />
          )}
          {tab === 'orders' && (
            <CustomerProductionOrders customerPublicId={customer.publicId} from={from} to={to} />
          )}
          {tab === 'tasks' && (
            <CustomerTasks customerPublicId={customer.publicId} from={from} to={to} />
          )}
          {tab === 'embroidery' && (
            <CustomerEmbroidery customerPublicId={customer.publicId} from={from} to={to} />
          )}
          {tab === 'deals' && (
            <CustomerDeals
              customerPublicId={customer.publicId}
              customerName={customer.displayName}
            />
          )}
          {tab === 'calls' && <CustomerCalls customerPublicId={customer.publicId} />}
          {tab === 'finance' && <CounterpartyFinance kind="Client" id={customer.publicId} />}
>>>>>>> origin/master
        </Stack>
      )}
      {customer && (
        <CustomerCardDialogs
          detail={detail}
          customer={customer}
          editing={editing}
          onCloseEdit={() => setEditing(false)}
        />
      )}
      <UnsavedClientDialog blocker={blocker} />
    </Box>
  );
}
