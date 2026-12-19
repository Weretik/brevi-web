import { CustomerDeals } from '@admin/deals/feature';
import { CustomerEmbroidery } from '@admin/embroidery/feature';
import { CustomerProductionOrders } from '@admin/production/feature';
import { CustomerQuotes } from '@admin/quotes/feature';
import { CustomerShipments } from '@admin/shipping/feature';
import { CustomerTasks } from '@admin/tasks/feature';
import { CustomerCalls } from '@admin/telephony/feature';

import { CustomerFiles } from '../../components/customer-files/customer-files';
import { CustomerFinanceTab } from '../../components/customer-finance/customer-finance-tab';
import { CustomerHistory } from '../../components/customer-timeline/customer-history';
import { CustomerNotes } from '../../components/customer-timeline/customer-notes';

import type { CustomerTab } from '../../hooks/customer-card/use-customer-tab';

interface Props {
  tab: CustomerTab;
  customerPublicId: string;
  customerName: string;
  /** «Угоди» is open to the user: «Фінанси» then counts the deals against the payments. */
  canSeeDeals: boolean;
  /** «Контрагенти» Edit: add and delete «Файли». */
  canEditFiles: boolean;
  from?: string;
  to?: string;
}

/** The list tabs of a client card; «Огляд» is rendered by the page itself. */
export function CustomerTabContent(props: Props) {
  const { tab, customerPublicId: id, customerName, canSeeDeals, canEditFiles, from, to } = props;
  switch (tab) {
    case 'quotes':
      return <CustomerQuotes customerPublicId={id} from={from} to={to} />;
    case 'orders':
      return <CustomerProductionOrders customerPublicId={id} from={from} to={to} />;
    case 'tasks':
      return <CustomerTasks customerPublicId={id} from={from} to={to} />;
    case 'embroidery':
      return <CustomerEmbroidery customerPublicId={id} from={from} to={to} />;
    case 'deals':
      return <CustomerDeals customerPublicId={id} customerName={customerName} />;
    case 'calls':
      return <CustomerCalls customerPublicId={id} />;
    case 'shipments':
      return <CustomerShipments customerPublicId={id} />;
    case 'finance':
      return <CustomerFinanceTab customerPublicId={id} canSeeDeals={canSeeDeals} />;
    case 'files':
      return <CustomerFiles customerPublicId={id} canEdit={canEditFiles} />;
    case 'notes':
      return <CustomerNotes customerPublicId={id} />;
    case 'history':
      return <CustomerHistory customerPublicId={id} />;
    default:
      return null;
  }
}
