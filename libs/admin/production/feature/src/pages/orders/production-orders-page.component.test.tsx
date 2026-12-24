import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ProductionOrderOldLink } from './production-order-old-link';
import { ProductionOrdersPage } from './production-orders-page';

const fixture = vi.hoisted(() => ({
  items: [] as unknown[],
  lists: [] as Record<string, unknown>[],
  summaries: [] as { query: Record<string, unknown>; skip: boolean }[],
}));

const page = {
  items: [],
  page: 1,
  pageSize: 50,
  total: 0,
  totalQuantity: 0,
  counts: { all: 4, new: 4, closed: 0, cancelled: 0 },
  managers: ['Олена', 'Анастасія'],
  stages: [
    { stage: 'New', count: 1, overdue: 0 },
    { stage: 'FabricOrdered', count: 0, overdue: 0 },
    { stage: 'FabricAvailable', count: 0, overdue: 0 },
    { stage: 'Cutting', count: 2, overdue: 1 },
    { stage: 'Application', count: 0, overdue: 0 },
    { stage: 'Sewing', count: 1, overdue: 0 },
    { stage: 'Ready', count: 0, overdue: 0 },
    { stage: 'Shipped', count: 0, overdue: 0 },
    { stage: 'Complete', count: 0, overdue: 0 },
  ],
  attention: { overdue: 1, dueSoon: 2 },
};
const row = {
  id: 5,
  number: 12,
  status: 'New',
  clientName: 'School 5',
  quoteId: 7,
  quoteNumber: 'КП-7',
  managerName: 'Олена',
  orderDate: '2026-11-04',
  itemsCount: 1,
  totalQuantity: 10,
  nearestDueDate: '2099-11-20',
  isTransferred: false,
  updatedAt: '2026-11-04T10:00:00Z',
  stage: 'Cutting',
  shippedQuantity: 0,
  items: [
    {
      modelCode: 'MOD-025',
      modelName: 'Куртка',
      quantity: 10,
      stage: 'Cutting',
      fabricName: 'Оксфорд',
      mainColor: 'чорний',
      additionalColors: [],
      applications: [],
      shippedQuantity: 0,
      shipmentUnconfirmed: false,
      overPlanSewn: 0,
      overPlanCut: 0,
      overPlanReasons: [],
    },
  ],
};
const idle = { isLoading: false, isFetching: false, error: undefined, refetch: vi.fn() };

vi.mock('@admin/production/data-access', () => ({
  useGetProductionOrdersQuery: (query: Record<string, unknown>) => {
    fixture.lists.push(query);
    return { ...idle, data: { ...page, items: fixture.items, total: fixture.items.length } };
  },
  useLazyGetProductionOrdersQuery: () => [vi.fn()],
  useGetProductionOrderFilterOptionsQuery: () => ({
    ...idle,
    data: { clients: [], models: [], fabrics: [], colors: [], seasons: ['Зима'] },
  }),
  useGetProductionModelSummaryQuery: (
    query: Record<string, unknown>,
    options: { skip: boolean },
  ) => {
    fixture.summaries.push({ query, skip: options.skip });
    return {
      ...idle,
      data: options.skip
        ? undefined
        : {
            rows: [
              {
                modelCode: 'MOD-052',
                modelName: 'Куртка «Віол»',
                season: 'Зима',
                category: 'Куртка',
                quantity: 12,
                ordersCount: 2,
              },
            ],
            totalQuantity: 12,
          },
    };
  },
  useImportProductionOrdersMutation: () => [vi.fn()],
  useImportProductionProgressMutation: () => [vi.fn()],
  useImportProductionReportPricesMutation: () => [vi.fn()],
}));

const actor = () => ({ canCreate: false, canImport: false }) as never;
const admin = () => ({ canCreate: true, canImport: true }) as never;

function renderPage(useOrderActor = actor, address = '/production/orders') {
  const router = createMemoryRouter(
    [
      {
        path: '/production/orders',
        element: (
          <ProductionOrderOldLink>
            <ProductionOrdersPage useOrderActor={useOrderActor} />
          </ProductionOrderOldLink>
        ),
      },
      { path: '/production/orders/:id', element: <p>Сторінка завдання</p> },
    ],
    { initialEntries: [address] },
  );
  render(<RouterProvider router={router} />);
  return router;
}

afterEach(() => {
  cleanup();
  fixture.lists = [];
  fixture.summaries = [];
});

describe('ProductionOrdersPage', () => {
  it('opens the page of a task from its row and comes back to the same selection', async () => {
    const user = userEvent.setup();
    fixture.items = [row];
    const router = renderPage();
    await user.click(screen.getByRole('button', { name: 'Усі 4' }));
    await user.click(await screen.findByText('School 5'));
    expect(await screen.findByText('Сторінка завдання')).toBeTruthy();
    expect(router.state.location.pathname).toBe('/production/orders/5');
    fixture.lists = [];
    await act(() => router.navigate(-1));
    expect(fixture.lists.at(-1)).toEqual(expect.objectContaining({ status: null }));
    fixture.items = [];
  });

  it('opens the page of the task from an old link of the side panel', async () => {
    const router = renderPage(actor, '/production/orders?order=17');
    expect(await screen.findByText('Сторінка завдання')).toBeTruthy();
    expect(router.state.location.pathname).toBe('/production/orders/17');
  });

  it('opens on «Нові» sorted by the nearest due date', () => {
    renderPage();

    expect(fixture.lists.at(-1)).toEqual(
      expect.objectContaining({ status: 'New', sort: 'due', stage: null, dueTo: null }),
    );
    expect(screen.getByRole('button', { name: 'Нові 4' }).getAttribute('aria-pressed')).toBe(
      'true',
    );
  });

  it('a stage of the conveyor filters the list and a second press removes it', async () => {
    const user = userEvent.setup();
    renderPage();
    const conveyor = screen.getByRole('group', { name: 'Етапи цеху' });
    expect(within(conveyor).queryByRole('button', { name: /Завершено/ })).toBeNull();

    await user.click(within(conveyor).getByRole('button', { name: 'Крій: 2, прострочено 1' }));
    expect(fixture.lists.at(-1)).toEqual(expect.objectContaining({ stage: 'Cutting' }));
    expect(screen.getByText('Етап: Крій')).toBeVisible();

    await user.click(within(conveyor).getByRole('button', { name: 'Крій: 2, прострочено 1' }));
    expect(fixture.lists.at(-1)).toEqual(expect.objectContaining({ stage: null }));
  });

  it('«Термін горить» narrows the list to «Нове» orders due within three days', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole('button', { name: 'Термін горить 3' }));
    const query = fixture.lists.at(-1);
    expect(query).toEqual(expect.objectContaining({ status: 'New' }));
    expect(query?.['dueTo']).toEqual(expect.any(String));
  });

  it('a stage of the conveyor brings the list back to «Нові»', async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getByRole('button', { name: 'Усі 4' }));
    expect(fixture.lists.at(-1)).toEqual(expect.objectContaining({ status: null }));

    const conveyor = screen.getByRole('group', { name: 'Етапи цеху' });
    await user.click(within(conveyor).getByRole('button', { name: 'Пошив: 1' }));
    expect(fixture.lists.at(-1)).toEqual(
      expect.objectContaining({ status: 'New', stage: 'Sewing' }),
    );
  });

  it('keeps the transfers from the old «Цех» in «⋯» for Admin only', async () => {
    const user = userEvent.setup();
    renderPage();
    expect(screen.queryByRole('button', { name: 'Ще дії' })).toBeNull();
    cleanup();

    renderPage(admin);
    await user.click(screen.getByRole('button', { name: 'Ще дії' }));
    expect(screen.getByRole('menuitem', { name: 'Імпорт завдань' })).toBeVisible();
    expect(screen.getByRole('menuitem', { name: 'Імпорт етапів' })).toBeVisible();
    await user.click(screen.getByRole('menuitem', { name: 'Ціни КП' }));
    expect(screen.getByText(/production-report-prices.json/)).toBeVisible();
  });

  it('«Фільтри» open in a side panel with the manager, and a set filter shows as a chip', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole('button', { name: 'Фільтри' }));
    const panel = screen.getByRole('dialog', { name: 'Фільтри' });
    await user.click(within(panel).getByRole('combobox', { name: 'Менеджер' }));
    await user.click(screen.getByRole('option', { name: 'Олена' }));
    expect(fixture.lists.at(-1)).toEqual(expect.objectContaining({ manager: 'Олена' }));
    await user.click(within(panel).getByRole('button', { name: 'Показати 0' }));

    expect(screen.getByText('Менеджер: Олена')).toBeVisible();
  });

  it('loads the summary only on its view and «Переглянути» opens the list of that model', async () => {
    const user = userEvent.setup();
    renderPage();

    expect(fixture.summaries.every((x) => x.skip)).toBe(true);
    await user.click(screen.getByRole('button', { name: 'Зведення за моделями' }));
    await user.click(screen.getByRole('button', { name: 'Сортування за пріоритетом (3)' }));
    expect(screen.getByRole('group', { name: 'Сортування за пріоритетом' })).toBeVisible();
    expect(fixture.summaries.at(-1)?.skip).toBe(false);

    await user.click(screen.getByRole('button', { name: 'Переглянути завдання: Куртка «Віол»' }));

    expect(screen.getByRole('button', { name: 'Список' }).getAttribute('aria-pressed')).toBe(
      'true',
    );
    expect(fixture.lists.at(-1)).toEqual(
      expect.objectContaining({ page: 1, filters: expect.objectContaining({ model: 'MOD-052' }) }),
    );
  });
});
