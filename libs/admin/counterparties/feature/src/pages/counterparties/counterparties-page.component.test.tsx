import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { CounterpartiesPage } from './counterparties-page';

import type { ReactNode } from 'react';

vi.mock('../customers/customers-reference-content', () => ({
  CustomersReferenceContent: ({ tabs }: { tabs: ReactNode }) => (
    <>
      {tabs}
      <h1>Клієнти з KeepinCRM</h1>
    </>
  ),
}));
vi.mock('../suppliers/suppliers-page', () => ({
  SuppliersPage: ({ tabs }: { tabs: ReactNode }) => (
    <>
      {tabs}
      <h1>Постачальники з KeepinCRM</h1>
    </>
  ),
}));

afterEach(cleanup);

function Where() {
  const location = useLocation();
  return <p>{`${location.pathname}${location.search}`}</p>;
}

function open(url: string, canSeePurchaseInvoices = false) {
  const router = createMemoryRouter(
    [
      {
        path: '/crm/counterparties',
        element: <CounterpartiesPage canSeePurchaseInvoices={canSeePurchaseInvoices} />,
      },
      { path: '*', element: <Where /> },
    ],
    { initialEntries: [url] },
  );
  render(<RouterProvider router={router} />);
  return router;
}

describe('CounterpartiesPage', () => {
  it('opens on «Клієнти», the first tab, and switches to «Постачальники» through `?tab=`', async () => {
    const router = open('/crm/counterparties');
    const tabs = screen.getAllByRole('tab').map((tab) => tab.textContent);
    expect(tabs).toEqual(['Клієнти', 'Постачальники']);
    expect(screen.getByRole('heading', { name: 'Клієнти з KeepinCRM' })).toBeVisible();

    await userEvent.click(screen.getByRole('tab', { name: 'Постачальники' }));
    expect(screen.getByRole('heading', { name: 'Постачальники з KeepinCRM' })).toBeVisible();
    expect(router.state.location.search).toBe('?tab=suppliers');

    await userEvent.click(screen.getByRole('tab', { name: 'Клієнти' }));
    expect(router.state.location.search).toBe('');
  });

  it('opens the supplier card for the old `?supplier=` link', async () => {
    open('/crm/counterparties?supplier=5');
    expect(await screen.findByText('/crm/counterparties/suppliers/5')).toBeInTheDocument();
  });

  it('leads only the Director from the old `?tab=purchases` to «Рахунки на закупку»', async () => {
    open('/crm/counterparties?tab=purchases&status=new', true);
    expect(await screen.findByText(/\?status=new$/)).toBeInTheDocument();
    cleanup();
    open('/crm/counterparties?tab=purchases');
    expect(screen.getByRole('heading', { name: 'Клієнти з KeepinCRM' })).toBeVisible();
  });
});
