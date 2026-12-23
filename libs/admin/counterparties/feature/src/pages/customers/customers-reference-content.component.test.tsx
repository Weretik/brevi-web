import { PageRightsProvider } from '@admin/shared/ui';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { CustomersReferenceContent } from './customers-reference-content';

const fixture = vi.hoisted(() => ({
  queries: [] as Record<string, unknown>[],
  sync: vi.fn(),
  create: vi.fn(),
  revise: vi.fn(),
}));
const row = {
  publicId: '11111111-1111-4111-8111-111111111111',
  kind: 'organization',
  displayName: 'ТОВ Нове',
  legalName: null,
  taxIdentity: null,
  ownerId: 1,
  active: true,
  revision: 2,
  updatedAt: '2026-11-02T12:00:00Z',
  keepinCrmId: '10',
  contactName: 'Олена',
  phones: ['+380671234567'],
  keepinSyncedAt: '2026-11-03T07:00:00Z',
};
vi.mock('@admin/counterparties/data-access', () => ({
  useListCustomersQuery: (query: Record<string, unknown>) => {
    fixture.queries.push(query);
    const total = query['active'] === false ? 3 : query['active'] === true ? 1 : 4;
    return {
      currentData: {
        rows: query['pageSize'] === 1 ? [] : [row],
        page: 1,
        pageSize: query['pageSize'],
        total,
        totalPages: 1,
      },
      isLoading: false,
      isFetching: false,
      error: undefined,
      refetch: vi.fn(),
    };
  },
  useSyncCustomersFromKeepinCrmMutation: () => [fixture.sync, { isLoading: false }],
  useCreateCustomerMutation: () => [fixture.create, { isLoading: false }],
  useReviseCustomerMutation: () => [fixture.revise, { isLoading: false }],
  useGetCustomerResponsiblesQuery: () => ({ data: [{ id: 17, name: 'Олена Коваль' }] }),
}));

afterEach(() => {
  cleanup();
  fixture.queries = [];
  fixture.sync.mockReset();
});

function renderContent(url = '/crm/counterparties', can: (action: string) => boolean = () => true) {
  const router = createMemoryRouter(
    [
      { path: '/crm/counterparties', element: <CustomersReferenceContent /> },
      { path: '/crm/counterparties/clients/:customerId', element: <h1>Картка клієнта</h1> },
    ],
    { initialEntries: [url] },
  );
  render(
    <PageRightsProvider can={can}>
      <RouterProvider router={router} />
    </PageRightsProvider>,
  );
  return router;
}

describe('«Контрагенти → Клієнти»', () => {
  it('hides «Оновити з KeepinCRM» and «Додати клієнта» from a role that may only look', () => {
    renderContent('/crm/counterparties', () => false);
    expect(screen.queryByRole('button', { name: 'Оновити з KeepinCRM' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Додати клієнта' })).not.toBeInTheDocument();
    expect(screen.getByText('ТОВ Нове')).toBeInTheDocument();
  });

  it('adds a client, keeps the panel open and never adds the same client twice', async () => {
    const user = userEvent.setup();
    fixture.create.mockReturnValue({
      unwrap: () => Promise.resolve({ ...row, displayName: 'ТОВ Старт' }),
    });
    fixture.revise.mockReturnValue({
      unwrap: () => Promise.resolve({ ...row, displayName: 'ТОВ Старт', revision: 3 }),
    });
    const router = renderContent();

    await user.click(screen.getByRole('button', { name: 'Додати клієнта' }));
    const panel = screen.getByRole('dialog', { name: 'Новий клієнт' });
    expect(panel).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Зберегти' }));
    expect(fixture.create).not.toHaveBeenCalled();

    await user.type(screen.getAllByRole('textbox')[0]!, 'ТОВ Старт');
    await user.click(screen.getByRole('button', { name: 'Зберегти' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Клієнта «ТОВ Старт» створено.');
    expect(screen.getByRole('button', { name: 'Зберегти' })).toBeDisabled();
    await user.type(screen.getAllByRole('textbox')[0]!, ' плюс');
    await user.click(screen.getByRole('button', { name: 'Зберегти' }));
    await waitFor(() => expect(fixture.revise).toHaveBeenCalledTimes(1));
    expect(fixture.create).toHaveBeenCalledTimes(1);
    expect(router.state.location.pathname).toBe('/crm/counterparties');
  });

  it('shows KeepinCRM clients with activity counts and opens the card on a row', async () => {
    const user = userEvent.setup();
    const router = renderContent();

    expect(screen.getByRole('heading', { name: 'Клієнти' })).toBeVisible();
    expect(await screen.findByText('ТОВ Нове')).toBeVisible();
    expect(screen.getByText('KeepinCRM 10')).toBeVisible();
    expect(screen.getByText(/Останнє оновлення:/)).toHaveTextContent(
      new Date(row.keepinSyncedAt).toLocaleString('uk-UA', {
        dateStyle: 'short',
        timeStyle: 'short',
      }),
    );
    expect(screen.getByText('Олена')).toBeVisible();
    expect(screen.getByRole('button', { name: /Активні/ })).toHaveTextContent('1');
    expect(screen.getByRole('button', { name: /Не використовуються/ })).toHaveTextContent('3');
    expect(fixture.queries).toContainEqual({ search: '', active: true, page: 1, pageSize: 25 });

    await user.click(screen.getByText('ТОВ Нове'));
    await waitFor(() =>
      expect(router.state.location.pathname).toBe(`/crm/counterparties/clients/${row.publicId}`),
    );
  });

  it('sends the search to the server and reports the KeepinCRM refresh', async () => {
    const user = userEvent.setup();
    fixture.sync.mockReturnValue({
      unwrap: async () => ({
        applied: true,
        received: 4,
        created: 1,
        updated: 2,
        unchanged: 1,
        deactivated: [],
        deleted: [],
        hiddenInUse: [],
      }),
    });
    renderContent();

    await user.type(screen.getByRole('textbox', { name: 'Пошук клієнтів' }), 'Нове');
    await waitFor(() =>
      expect(fixture.queries).toContainEqual({
        search: 'Нове',
        active: true,
        page: 1,
        pageSize: 25,
      }),
    );
    await user.click(screen.getByRole('button', { name: 'Оновити з KeepinCRM' }));
    expect(
      await screen.findByText('Оновлено з KeepinCRM: отримано 4, нових 1, оновлено 2, без змін 1.'),
    ).toBeVisible();
  });
});
