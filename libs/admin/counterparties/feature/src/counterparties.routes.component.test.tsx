import { cleanup, render, screen } from '@testing-library/react';
import { RouterProvider, createMemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';

import { createCounterpartiesRoutes } from './counterparties.routes';

afterEach(cleanup);

const none = {
  quotes: false,
  createQuotes: false,
  productionOrders: false,
  tasks: false,
  embroidery: false,
  createEmbroidery: false,
  deleteNotes: false,
  taskActions: {
    viewerUserId: null,
    canSee: false,
    canAdd: false,
    canGive: false,
    canManage: false,
    canComplete: false,
  },
  createProductionOrders: false,
  editReceivables: false,
};
const options = {
  useCustomerCardAccess: () => ({
    ...none,
    finance: false,
    deals: false,
    calls: false,
    correspondence: false,
    leads: false,
    shipments: false,
    editCard: false,
  }),
  useSupplierCardAccess: () => ({
    materials: false,
    products: false,
    fabricStock: false,
    purchaseInvoices: false,
    finance: false,
  }),
};

function Where() {
  const location = useLocation();
  return <p>{`${location.pathname}${location.search}`}</p>;
}

/** The old addresses only; the new pages are stubbed, so the test reads where a redirect lands. */
function open(url: string) {
  const redirects = createCounterpartiesRoutes(options).filter(
    (route) => !route.path.startsWith('/crm/counterparties'),
  );
  const router = createMemoryRouter(
    [
      ...redirects,
      { path: '/crm/counterparties', element: <Where /> },
      { path: '/crm/counterparties/clients/:customerId', element: <Where /> },
      { path: '/crm/counterparties/suppliers/:supplierId', element: <Where /> },
    ],
    { initialEntries: [url] },
  );
  render(<RouterProvider router={router} />);
}

describe('counterparties routes', () => {
  it('registers the page and both cards under «Менеджер сервісу»', () => {
    expect(createCounterpartiesRoutes(options).map((route) => route.path)).toEqual(
      expect.arrayContaining([
        '/crm/counterparties',
        '/crm/counterparties/clients/:customerId',
        '/crm/counterparties/suppliers/:supplierId',
      ]),
    );
  });

  it.each([
    ['/references/counterparties', '/crm/counterparties?tab=suppliers'],
    ['/references/counterparties?tab=clients', '/crm/counterparties'],
    ['/references/counterparties?tab=clients&search=a', '/crm/counterparties?search=a'],
    ['/references/counterparties?supplier=5', '/crm/counterparties?supplier=5'],
    [
      '/references/counterparties?tab=purchases&status=new',
      '/crm/counterparties?tab=purchases&status=new',
    ],
    [
      '/references/counterparties/suppliers/7?tab=fabrics',
      '/crm/counterparties/suppliers/7?tab=fabrics',
    ],
    ['/references/counterparties/suppliers/abc', '/crm/counterparties?tab=suppliers'],
    ['/references/counterparties/suppliers/0?tab=fabrics', '/crm/counterparties?tab=suppliers'],
    ['/references/supplier', '/crm/counterparties?tab=suppliers'],
    ['/references/supplier?search=a', '/crm/counterparties?search=a&tab=suppliers'],
    ['/crm/clients', '/crm/counterparties'],
    ['/crm/clients?search=a', '/crm/counterparties?search=a'],
    ['/crm/clients?tab=suppliers&search=a', '/crm/counterparties?search=a'],
    ['/crm/clients/new', '/crm/counterparties'],
    ['/crm/clients/new?search=a', '/crm/counterparties?search=a'],
    ['/crm/clients/c-40?tab=finance', '/crm/counterparties/clients/c-40?tab=finance'],
  ])('sends the old %s to %s', async (from, to) => {
    open(from);
    expect(await screen.findByText(to)).toBeInTheDocument();
  });
});
