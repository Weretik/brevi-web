import { useSearchParams } from 'react-router-dom';

import type { CustomerCardAccess } from '../../counterparties.routes';

export type CustomerTab =
  | 'overview'
  | 'quotes'
  | 'orders'
  | 'tasks'
  | 'embroidery'
  | 'deals'
  | 'calls'
  | 'letters'
  | 'shipments'
  | 'finance'
  | 'files'
  | 'notes'
  | 'history';

/** Tabs of the card itself, open to everyone who may open the card (CP-002, CP-003). */
type OwnTab = 'overview' | 'files' | 'notes' | 'history';

const pages: Readonly<Record<Exclude<CustomerTab, OwnTab>, keyof CustomerCardAccess>> = {
  quotes: 'quotes',
  orders: 'productionOrders',
  tasks: 'tasks',
  embroidery: 'embroidery',
  deals: 'deals',
  calls: 'calls',
  letters: 'correspondence',
  shipments: 'shipments',
  finance: 'finance',
};

/**
 * The tabs of a client card the user may open: «Огляд», «Файли», «Нотатки» and «Історія змін» always, the
 * lists of other pages by «Права доступу».
 */
export function customerTabs(access: CustomerCardAccess): CustomerTab[] {
  return [
    'overview',
    ...(Object.keys(pages) as Exclude<CustomerTab, OwnTab>[]).filter((tab) => access[pages[tab]]),
    'files',
    'notes',
    'history',
  ];
}

/** `?tab=` of the client card (CARD-001); an unknown or forbidden tab is «Огляд». */
export function useCustomerTab(access: CustomerCardAccess) {
  const [params, setParams] = useSearchParams();
  const allowed = customerTabs(access);
  const raw = params.get('tab');
  const tab = allowed.find((value) => value === raw) ?? 'overview';
  const setTab = (next: CustomerTab) => {
    const query = new URLSearchParams(params);
    if (next === 'overview') query.delete('tab');
    else query.set('tab', next);
    setParams(query, { replace: true });
  };
  return { tab, tabs: allowed, setTab };
}
