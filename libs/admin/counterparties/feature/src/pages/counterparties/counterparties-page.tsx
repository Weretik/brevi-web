import { purchaseInvoicesPath } from '@admin/purchasing/feature';
import { Tab, Tabs } from '@mui/material';
import { Navigate, useSearchParams } from 'react-router-dom';

import { CounterpartiesTabContent } from './counterparties-tab-content';
import {
  counterpartiesTabOf,
  counterpartiesTabs,
  defaultCounterpartiesTab,
} from '../../model/counterparties-tabs';
import { supplierCardPath } from '../../model/counterparty-paths';

import type { CounterpartiesTab } from '../../model/counterparties-tabs';

interface Props {
  /** The app passes the role check: only the Director sees «Рахунки на закупку» of a supplier. */
  canSeePurchaseInvoices?: boolean;
}

/**
 * «Менеджер сервісу → Контрагенти»: clients and suppliers from KeepinCRM, switched by `?tab=`.
 * The old `?supplier=<id>` link opens the supplier card; the old `?tab=purchases` link leads the Director to
 * «Бухгалтерія → Рахунки на закупку».
 */
export function CounterpartiesPage({ canSeePurchaseInvoices = false }: Props) {
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = counterpartiesTabOf(searchParams.get('tab'));
  const openSupplierId = Number(searchParams.get('supplier')) || null;
  if (openSupplierId) return <Navigate to={supplierCardPath(openSupplierId)} replace />;
  if (canSeePurchaseInvoices && searchParams.get('tab') === 'purchases') {
    const kept = new URLSearchParams(searchParams);
    kept.delete('tab');
    const query = kept.toString();
    return (
      <Navigate to={query ? `${purchaseInvoicesPath}?${query}` : purchaseInvoicesPath} replace />
    );
  }
  const tabs = (
    <Tabs
      value={tab}
      aria-label="Контрагенти"
      onChange={(_, next: CounterpartiesTab) =>
        setSearchParams(next === defaultCounterpartiesTab ? {} : { tab: next }, { replace: true })
      }
      sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}
    >
      {counterpartiesTabs.map((item) => (
        <Tab key={item.value} value={item.value} label={item.label} />
      ))}
    </Tabs>
  );
  return <CounterpartiesTabContent tab={tab} tabs={tabs} />;
}

export default CounterpartiesPage;
