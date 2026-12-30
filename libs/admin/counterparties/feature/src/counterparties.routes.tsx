import { lazy } from 'react';
import { Navigate, useLocation, useParams } from 'react-router-dom';

import {
  counterpartiesPageUrl,
  counterpartiesPath,
  counterpartiesTabPath,
  customerCardPath,
  supplierCardPath,
  supplierIdOf,
} from './model/counterparty-paths';

import type { CounterpartiesTab } from './model/counterparties-tabs';
import type { CardTaskAccess } from '@admin/tasks/model';
import type { RouteObject } from 'react-router-dom';

const CounterpartiesPage = lazy(() => import('./pages/counterparties/counterparties-page'));
const CustomerDetailPage = lazy(() => import('./pages/customers/customer-detail-page'));
const SupplierCardPage = lazy(() => import('./pages/suppliers/supplier-card-page'));

/** The pages of «Права доступу» a client card's tabs follow (CARD-001). */
export interface CustomerCardAccess {
  /** «КП»: the tab «КП». */
  readonly quotes: boolean;
  /** «КП» Create: «Нова КП» in the header and «Нове КП» on the tab (access audit 2026-12-20). */
  readonly createQuotes: boolean;
  /** «Виробничі завдання»: the tab «Завдання в цех». */
  readonly productionOrders: boolean;
  /** «Мої завдання»: the tab «Завдання менеджерам». */
  readonly tasks: boolean;
  /** «Ціна вишивки»: the tab «Розрахунки вишивки». */
  readonly embroidery: boolean;
  /** «Ціна вишивки» Create: «Новий розрахунок» saved for this client. */
  readonly createEmbroidery: boolean;
  /** «Бухгалтерія»: the tab «Фінанси». */
  readonly finance: boolean;
  /** «Угоди»: the tab «Угоди» (deals from KeepinCRM). */
  readonly deals: boolean;
  /** «Дзвінки»: the tab «Дзвінки» (calls from Binotel). */
  readonly calls: boolean;
  /** «Листування»: the tab of the same name (letters of the managers' work Gmail). */
  readonly correspondence: boolean;
  /** «Ліди»: «Історія ліда» on «Огляд», the leads this client came from (LEAD-003). */
  readonly leads: boolean;
  /** «Відправки»: the tab «Відправки» (delivery addresses and Nova Poshta waybills). */
  readonly shipments: boolean;
  /**
   * «Контрагенти» Edit: «Редагувати» the card, add and change contacts and notes, add and delete «Файли»
   * (CP-003, access audit 2026-12-20).
   */
  readonly editCard: boolean;
  /** «Контрагенти» Delete («Видаляти нотатки клієнтів»): «Видалити» a note (правка 19.12 п.3). */
  readonly deleteNotes: boolean;
  /** «Мій день» Edit: «Додати завдання» and «Редагувати» an own task from the card (правка 19.12 п.54). */
  readonly taskActions: CardTaskAccess;
  /** «Виробничі завдання» Create: «Нове завдання в цех» from a КП of this client (правка 19.12 п.55). */
  readonly createProductionOrders: boolean;
  /** «Борги клієнтів» Edit (the director): the debt start date and a client's opening debt (REC-001). */
  readonly editReceivables: boolean;
}

/** The pages of «Права доступу» a supplier card's tabs follow (CARD-001). */
export interface SupplierCardAccess {
  /** «Матеріали»: the tabs «Тканини» and «Фурнітура». */
  readonly materials: boolean;
  /** «Товари»: the tab «Товари». */
  readonly products: boolean;
  /** «Склад тканин»: the tab «Прихід на склад». */
  readonly fabricStock: boolean;
  /** «Рахунки на закупку»: the tab of the same name. */
  readonly purchaseInvoices: boolean;
  /** «Бухгалтерія»: the tab «Фінанси». */
  readonly finance: boolean;
}

export interface CounterpartiesRouteOptions {
  /** What the signed-in user may open in a client card. */
  useCustomerCardAccess: () => CustomerCardAccess;
  /** What the signed-in user may open in a supplier card. */
  useSupplierCardAccess: () => SupplierCardAccess;
}

/**
 * An old address of the page: its query stays; `tab` (when given) opens that tab. The old
 * `/references/counterparties` had suppliers as its default tab; `?supplier=` and `?tab=purchases` stay.
 */
function LegacyPageRedirect({
  tab,
  legacyDefault,
}: {
  tab?: CounterpartiesTab;
  legacyDefault?: boolean;
}) {
  const params = new URLSearchParams(useLocation().search);
  if (tab) params.set('tab', tab);
  else if (legacyDefault && !params.has('tab') && !params.has('supplier'))
    params.set('tab', 'suppliers');
  return <Navigate to={counterpartiesPageUrl(params)} replace />;
}

/** An old card address: the same card under `/crm/counterparties` with its query kept, else the list. */
function LegacyCardRedirect({ to }: { to: (id: string) => string | null }) {
  const { id = '' } = useParams();
  const search = useLocation().search;
  const card = to(id);
  return <Navigate to={card ? `${card}${search}` : counterpartiesTabPath('suppliers')} replace />;
}

const toCustomerCard = (id: string) => customerCardPath(id);
const toSupplierCard = (id: string) => {
  const supplierId = supplierIdOf(id);
  return supplierId === null ? null : supplierCardPath(supplierId);
};

/** «Менеджер сервісу → Контрагенти», its client and supplier cards, and the old addresses. */
export function createCounterpartiesRoutes({
  useCustomerCardAccess,
  useSupplierCardAccess,
}: CounterpartiesRouteOptions): (RouteObject & { path: string })[] {
  function Counterparties() {
    return <CounterpartiesPage canSeePurchaseInvoices={useSupplierCardAccess().purchaseInvoices} />;
  }
  function CustomerCard() {
    return <CustomerDetailPage access={useCustomerCardAccess()} />;
  }
  function SupplierCard() {
    return <SupplierCardPage access={useSupplierCardAccess()} />;
  }
  const clientsTab = <LegacyPageRedirect tab="clients" />;
  return [
    { path: counterpartiesPath, element: <Counterparties /> },
    { path: `${counterpartiesPath}/clients/:customerId`, element: <CustomerCard /> },
    { path: `${counterpartiesPath}/suppliers/:supplierId`, element: <SupplierCard /> },
    { path: '/references/counterparties', element: <LegacyPageRedirect legacyDefault /> },
    {
      path: '/references/counterparties/suppliers/:id',
      element: <LegacyCardRedirect to={toSupplierCard} />,
    },
    { path: '/references/supplier', element: <LegacyPageRedirect tab="suppliers" /> },
    { path: '/crm/clients', element: clientsTab },
    { path: '/crm/clients/new', element: clientsTab },
    { path: '/crm/clients/:id', element: <LegacyCardRedirect to={toCustomerCard} /> },
  ];
}
