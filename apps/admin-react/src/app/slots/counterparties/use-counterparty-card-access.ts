import { canAccess, canUsePurchaseInvoices, useAdminSession } from '@admin/core/auth';

import { useCardTaskAccess } from '../tasks/use-task-viewer';

import type { CustomerCardAccess, SupplierCardAccess } from '@admin/counterparties/feature';

/** Client card tabs (CARD-001): each follows the «Права доступу» page of its list. */
export function useCustomerCardAccess(): CustomerCardAccess {
  const taskActions = useCardTaskAccess();
  const session = useAdminSession();
  const can = (page: string, action?: Parameters<typeof canAccess>[2]) =>
    session.status === 'authenticated' && canAccess(session.user, page, action);
  return {
    quotes: can('quotes'),
    createQuotes: can('quotes', 'create'),
    productionOrders: can('production-orders'),
    tasks: can('tasks'),
    embroidery: can('embroidery'),
    createEmbroidery: can('embroidery', 'create'),
    finance: can('accounting'),
    deals: can('deals'),
    calls: can('calls'),
    correspondence: can('correspondence'),
    leads: can('leads'),
    shipments: can('shipments'),
    editCard: can('counterparties', 'edit'),
    deleteNotes: can('counterparties', 'delete'),
    taskActions,
    createProductionOrders: can('production-orders', 'create') && can('quotes'),
    editReceivables: can('receivables-settings', 'edit'),
  };
}

/** Supplier card tabs (CARD-001): each follows the «Права доступу» page of its list. */
export function useSupplierCardAccess(): SupplierCardAccess {
  const session = useAdminSession();
  const can = (page: string) => session.status === 'authenticated' && canAccess(session.user, page);
  return {
    materials: can('materials'),
    products: can('products'),
    fabricStock: can('fabric-stock'),
    purchaseInvoices: session.status === 'authenticated' && canUsePurchaseInvoices(session.user),
    finance: can('accounting'),
  };
}
