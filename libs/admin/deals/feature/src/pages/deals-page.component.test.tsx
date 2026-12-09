import { PageRightsProvider } from '@admin/shared/ui';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { DealsPage } from './deals-page';

import type { DealDetail, DealsQuery, DealSummary } from '@admin/deals/model';

const fixture = vi.hoisted(() => ({
  items: [] as unknown[],
  total: undefined as number | undefined,
  error: undefined as unknown,
  queries: [] as unknown[],
  detail: undefined as unknown,
  importDeals: vi.fn(),
  importing: false,
  refetch: vi.fn(),
}));

vi.mock('@admin/deals/data-access', () => ({
  useGetDealsQuery: (query: unknown) => {
    fixture.queries.push(query);
    return {
      data: fixture.error
        ? undefined
        : {
            items: fixture.items,
            page: 1,
            pageSize: 50,
            total: fixture.total ?? fixture.items.length,
          },
      isSuccess: !fixture.error,
      isFetching: false,
      error: fixture.error,
      refetch: fixture.refetch,
    };
  },
  useGetDealQuery: () => ({ currentData: fixture.detail, isFetching: false, isError: false }),
  useImportDealsFromKeepinCrmMutation: () => [
    fixture.importDeals,
    { isLoading: fixture.importing },
  ],
}));

const paid: DealSummary = {
  id: 'd1',
  title: 'Куртки для СТО',
  customerId: 'c-1',
  customerName: 'ТОВ «Мрія»',
  responsibleName: 'Олена Коваль',
  funnelName: 'Продажі',
  stageName: 'Оплачено',
  total: 12500,
  currency: 'UAH',
  result: null,
  openedAt: '2026-12-01T10:00:00Z',
  closedAt: null,
  keepinCrmAgreementId: 1042,
};

const unknownClient: DealSummary = {
  ...paid,
  id: 'd2',
  title: 'Фартухи',
  customerId: null,
  customerName: 'ФОП Іваненко',
  stageName: 'Нова',
  keepinCrmAgreementId: 1043,
};

const lastQuery = () => fixture.queries.at(-1) as DealsQuery;

function renderPage(allowed: readonly string[] = ['edit'], url = '/crm/deals') {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <PageRightsProvider can={(action) => allowed.includes(action)}>
        <DealsPage />
      </PageRightsProvider>
    </MemoryRouter>,
  );
}

const importButton = () => screen.queryByRole('button', { name: /Оновити з KeepinCRM/ });

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  Object.assign(fixture, { items: [], total: undefined, error: undefined, queries: [] });
  Object.assign(fixture, { detail: undefined, importing: false });
});

describe('DealsPage', () => {
  it('lists deals with the client link, a missing-client note, the sum and the date (SC-01)', async () => {
    fixture.items = [paid, unknownClient];
    renderPage();

    expect(lastQuery()).toEqual({ page: 1, pageSize: 50, search: undefined, stage: undefined });
    const grid = await screen.findByRole('grid', { name: 'Угоди' });
    expect(within(grid).getByText('№ 1042')).toBeInTheDocument();
    expect(within(grid).getByRole('link', { name: 'ТОВ «Мрія»' })).toHaveAttribute(
      'href',
      '/crm/counterparties/clients/c-1',
    );
    expect(within(grid).getAllByText('клієнта не знайдено в Brevi')).toHaveLength(1);
    expect(within(grid).getAllByText(/12\s500,00 ₴/)).toHaveLength(2);
    expect(within(grid).getAllByText('01.12.2026')).toHaveLength(2);
  });

  it('explains an empty list and offers the import only with «Редагувати» (SC-02)', () => {
    renderPage();
    expect(screen.getByText('Угод ще немає')).toBeInTheDocument();
    expect(importButton()).toBeInTheDocument();

    cleanup();
    renderPage([]);
    expect(screen.getByText('Угод ще немає')).toBeInTheDocument();
    expect(importButton()).not.toBeInTheDocument();
  });

  it('hides «Оновити з KeepinCRM» without «Редагувати» (SC-03)', () => {
    fixture.items = [paid];
    renderPage([]);
    expect(importButton()).not.toBeInTheDocument();
  });

  it('imports once while pending and shows the result line (SC-04)', async () => {
    fixture.items = [paid];
    let finish: (value: unknown) => void = () => undefined;
    fixture.importDeals.mockReturnValue({
      unwrap: () => new Promise((resolve) => (finish = resolve)),
    });
    renderPage();

    await userEvent.click(importButton()!);
    await userEvent.click(importButton()!);
    expect(fixture.importDeals).toHaveBeenCalledTimes(1);

    finish({ received: 4, added: 2, updated: 1, unchanged: 1, customerNotFound: 1, skipped: [] });
    expect(
      await screen.findByText(
        'Отримано 4: додано 2, оновлено 1, без змін 1, клієнта не знайдено 1.',
      ),
    ).toBeInTheDocument();
  });

  it('locks the button while the import runs (SC-04)', () => {
    fixture.items = [paid];
    fixture.importing = true;
    renderPage();
    expect(screen.getByRole('button', { name: /Оновлення…/ })).toBeDisabled();
  });

  it("shows the server's text when another import runs or KeepinCRM fails (SC-05)", async () => {
    fixture.items = [paid];
    const message = 'KeepinCRM не відповідає. Дані в Brevi не змінено.';
    fixture.importDeals.mockReturnValue({
      unwrap: () => Promise.reject({ code: 'Server', status: 503, message, fieldErrors: {} }),
    });
    renderPage();

    await userEvent.click(importButton()!);
    expect(await screen.findByText(message)).toBeInTheDocument();
  });

  it('filters by stage and searches after a pause, back to page 1 (SC-06)', async () => {
    fixture.items = [paid, unknownClient];
    renderPage(['edit'], '/crm/deals?page=2');

    await userEvent.click(screen.getByRole('button', { name: 'Стадія' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Нова' }));
    expect(lastQuery()).toMatchObject({ page: 1, stage: 'Нова' });

    await userEvent.type(screen.getByRole('textbox', { name: 'Пошук угод' }), 'куртка');
    await waitFor(() => expect(lastQuery()).toMatchObject({ search: 'куртка', stage: 'Нова' }));
  });

  it('opens a deal with its lines and comment (SC-07)', async () => {
    fixture.items = [paid];
    const detail: DealDetail = {
      ...paid,
      comment: 'Доставка Новою поштою',
      keepinCrmUpdatedAt: null,
      createdAt: '2026-12-09T10:00:00Z',
      updatedAt: '2026-12-09T10:00:00Z',
      lines: [
        {
          position: 1,
          title: 'Куртка робоча',
          sku: 'KR-1',
          quantity: 5,
          price: 2500,
          total: 12500,
        },
      ],
    };
    fixture.detail = detail;
    renderPage();

    await userEvent.click(await screen.findByText('Куртки для СТО'));
    const lines = await screen.findByRole('table', { name: 'Товари угоди' });
    expect(within(lines).getByText('Куртка робоча')).toBeInTheDocument();
    expect(within(lines).getByText('KR-1')).toBeInTheDocument();
    expect(screen.getByText('Доставка Новою поштою')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Редагувати' })).not.toBeInTheDocument();
    for (const block of ['Клієнт і відповідальний', 'Дати', 'Товари (1)', 'Коментар']) {
      expect(screen.getByRole('heading', { name: block })).toBeInTheDocument();
    }
    expect(within(lines).getByText('Разом')).toBeInTheDocument();
  });

  it('shows a load error with «Повторити»', async () => {
    fixture.error = { code: 'Server', status: 500, message: 'Збій сервера.', fieldErrors: {} };
    renderPage();
    expect(screen.getByText('Збій сервера.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Повторити' }));
    expect(fixture.refetch).toHaveBeenCalled();
  });
});
