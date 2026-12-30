import { CardLetters } from '@admin/correspondence/feature';
import { CustomerDeals } from '@admin/deals/feature';
import { CustomerEmbroidery } from '@admin/embroidery/feature';
import { embroideryCardState } from '@admin/embroidery/model';
import { CustomerProductionOrders } from '@admin/production/feature';
import { CustomerQuotes } from '@admin/quotes/feature';
import { CustomerShipments } from '@admin/shipping/feature';
import { CustomerTasks } from '@admin/tasks/feature';
import { CustomerCalls } from '@admin/telephony/feature';
import { useNavigate } from 'react-router-dom';

import { CustomerFiles } from '../../components/customer-files/customer-files';
import { CustomerFinanceTab } from '../../components/customer-finance/customer-finance-tab';
import { CustomerHistory } from '../../components/customer-timeline/customer-history';
import { CustomerNotes } from '../../components/customer-timeline/customer-notes';
import { newProductionOrderPath, newQuoteState } from '../../model/customer-card-links';

import type { CustomerCardAccess } from '../../counterparties.routes';
import type { CustomerTab } from '../../hooks/customer-card/use-customer-tab';
import type { CustomerDetail } from '@admin/counterparties/model';

interface Props {
  tab: CustomerTab;
  customer: CustomerDetail;
  access: CustomerCardAccess;
  from?: string;
  to?: string;
}

/**
 * The list tabs of a client card; «Огляд» is rendered by the page itself. Each tab with records the
 * person may add has its «Додати» (правка 19.12 п.55), bound to this client; a row opens the record's
 * own form. Calls, letters and history stay read-only.
 */
export function CustomerTabContent({ tab, customer, access, from, to }: Props) {
  const navigate = useNavigate();
  const { publicId: id, displayName: name } = customer;
  switch (tab) {
    case 'quotes':
      return (
        <CustomerQuotes
          customerPublicId={id}
          onCreate={
            access.createQuotes
              ? () => navigate('/crm/quotes/new', { state: newQuoteState(customer) })
              : undefined
          }
          from={from}
          to={to}
        />
      );
    case 'orders':
      return (
        <CustomerProductionOrders
          customerPublicId={id}
          onCreate={
            access.createProductionOrders ? () => navigate(newProductionOrderPath(name)) : undefined
          }
          from={from}
          to={to}
        />
      );
    case 'tasks':
      return (
        <CustomerTasks
          customerPublicId={id}
          customerName={name}
          access={access.taskActions}
          from={from}
          to={to}
        />
      );
    case 'embroidery':
      return (
        <CustomerEmbroidery
          customerPublicId={id}
          onCreate={
            access.createEmbroidery
              ? () =>
                  navigate('/crm/embroidery', {
                    state: embroideryCardState({ publicId: id, name }),
                  })
              : undefined
          }
          from={from}
          to={to}
        />
      );
    case 'deals':
      return <CustomerDeals customerPublicId={id} customerName={name} />;
    case 'calls':
      return <CustomerCalls customerPublicId={id} />;
    case 'letters':
      return <CardLetters key={id} card={{ customerId: id }} />;
    case 'shipments':
      return <CustomerShipments customerPublicId={id} />;
    case 'finance':
      return (
        <CustomerFinanceTab
          customerPublicId={id}
          canSeeDeals={access.deals}
          canEditReceivables={access.editReceivables}
        />
      );
    case 'files':
      return <CustomerFiles customerPublicId={id} canEdit={access.editCard} />;
    case 'notes':
      return (
        <CustomerNotes
          customerPublicId={id}
          canEdit={access.editCard}
          canDelete={access.deleteNotes}
        />
      );
    case 'history':
      return <CustomerHistory customerPublicId={id} />;
    default:
      return null;
  }
}
