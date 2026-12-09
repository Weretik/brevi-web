import { lazy } from 'react';
import { Navigate, useLocation, useParams } from 'react-router-dom';

import {
  counterpartiesPath,
  counterpartiesTabPath,
  customerCardPath,
  supplierCardPath,
} from './model/counterparty-paths';

import type { RouteObject } from 'react-router-dom';

const CounterpartiesPage = lazy(() => import('./pages/counterparties/counterparties-page'));
const CustomerDetailPage = lazy(() => import('./pages/customers/customer-detail-page'));
const SupplierCardPage = lazy(() => import('./pages/suppliers/supplier-card-page'));

/** The pages of «Права доступу» a client card's tabs follow (CARD-001). */
export interface CustomerCardAccess {
  /** «КП»: the tab «КП» and «Нова КП». */
  readonly quotes: boolean;
  /** «Виробничі завдання»: the tab «Завдання в цех». */
  readonly productionOrders: boolean;
  /** «Мої завдання»: the tab «Завдання менеджерам». */
  readonly tasks: boolean;
  /** «Ціна вишивки»: the tab «Розрахунки вишивки». */
  readonly embroidery: boolean;
  /** «Бухгалтерія»: the tab «Фінанси». */
  readonly finance: boolean;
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

/** The old `/references/counterparties`: suppliers were its default tab; `?supplier=` and `?tab=purchases` stay. */
function LegacyCounterpartiesRedirect() {
  const params = new URLSearchParams(useLocation().search);
  if (!params.has('tab') && !params.has('supplier')) params.set('tab', 'suppliers');
  const query = params.toString();
  return <Navigate to={query ? `${counterpartiesPath}?${query}` : counterpartiesPath} replace />;
}

/** An old card address: the same card under `/crm/counterparties`, with its query kept. */
function LegacyCardRedirect({ to }: { to: (id: string) => string }) {
  const { id = '' } = useParams();
  return <Navigate to={`${to(id)}${useLocation().search}`} replace />;
}

const toCustomerCard = (id: string) => customerCardPath(id);
const toSupplierCard = (id: string) => supplierCardPath(Number(id));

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
  const clientsTab = <Navigate to={counterpartiesTabPath('clients')} replace />;
  return [
    { path: counterpartiesPath, element: <Counterparties /> },
    { path: `${counterpartiesPath}/clients/:customerId`, element: <CustomerCard /> },
    { path: `${counterpartiesPath}/suppliers/:supplierId`, element: <SupplierCard /> },
    { path: '/references/counterparties', element: <LegacyCounterpartiesRedirect /> },
    {
      path: '/references/counterparties/suppliers/:id',
      element: <LegacyCardRedirect to={toSupplierCard} />,
    },
    {
      path: '/references/supplier',
      element: <Navigate to={counterpartiesTabPath('suppliers')} replace />,
    },
    { path: '/crm/clients', element: clientsTab },
    { path: '/crm/clients/new', element: clientsTab },
    { path: '/crm/clients/:id', element: <LegacyCardRedirect to={toCustomerCard} /> },
  ];
}
