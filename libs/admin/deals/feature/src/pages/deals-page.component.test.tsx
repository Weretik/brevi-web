import { PageRightsProvider } from '@admin/shared/ui';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { DealsPage } from './deals-page';

import type { DealDetail, DealsQuery, DealSummary } from '@admin/deals/model';

const fixture = vi.hoisted(() => ({
  legalEntities: [] as unknown[],
  items: [] as unknown[],
  total: undefined as number | undefined,
  error: undefined as unknown,
  queries: [] as unknown[],
  detail: undefined as unknown,
  importDeals: vi.fn(),
  importing: false,
  refetch: vi.fn(),
  createDeal: vi.fn(),
  editDeal: vi.fn(),
  deleteDeal: vi.fn(),
  saveStages: vi.fn(),
  links: [] as unknown[],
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
  useGetDealOptionsQuery: () => ({
    data: {
      responsibles: [
        { id: 5, name: 'Олена Коваль' },
        { id: 6, name: 'Петро Шевчук' },
      ],
      funnelNames: ['Продажі'],
      stageNames: ['Оплачено', 'Відвантажено'],
    },
  }),
  useCreateDealMutation: () => [fixture.createDeal, { isLoading: false }],
  useEditDealMutation: () => [fixture.editDeal, { isLoading: false }],
  useDeleteDealMutation: () => [fixture.deleteDeal, { isLoading: false }],
  useGetDealLinksQuery: () => ({ data: fixture.links, isFetching: false, isError: false }),
  useSaveDealStagesMutation: () => [fixture.saveStages, { isLoading: false }],
}));

vi.mock('@admin/quotes/data-access', () => ({
  useSearchQuoteCatalogQuery: () => ({
    data: {
      items: [{ productId: 11, name: 'Куртка «Верде»', code: '0123', season: 'Зима' }],
    },
    isFetching: false,
    isError: false,
  }),
  useListQuotesQuery: () => ({
    data: {
      items: [
        { id: 47, number: '47-9-2026', kind: 'Request', internalName: 'Куртки' },
        { id: 48, number: '48-9-2026', kind: 'Introduction', internalName: 'Каталог' },
      ],
    },
    isFetching: false,
    isError: false,
  }),
  useGetQuoteQuery: (id: number, options: { skip: boolean }) => ({
    currentData: options.skip
      ? undefined
      : {
          id,
          items: [
            { id: 1, name: 'Куртка «Верде»', code: '0123' },
            { id: 2, name: 'Шапка', code: null },
          ],
        },
    isFetching: false,
    isError: false,
  }),
}));

vi.mock('@admin/counterparties/data-access', () => ({
  useGetCustomerNamesQuery: (_id: string, options?: { skip?: boolean }) => ({
    currentData: options?.skip ? undefined : { legalEntities: fixture.legalEntities, aliases: [] },
  }),
  useListCustomersQuery: (_query: unknown, options: { skip: boolean }) => ({
    data: options.skip
      ? undefined
      : { rows: [{ publicId: 'c-1', displayName: 'ТОВ «Мрія»' }], total: 1 },
  }),
}));

const mal = {
  id: 'le-1',
  name: 'Папір-Мал ТОВ',
  taxCode: '12345678',
  iban: null,
  address: null,
  isPrimary: true,
};
const product = {
  id: 'le-2',
  name: 'Папір Продакт',
  taxCode: null,
  iban: null,
  address: null,
  isPrimary: false,
};

const paid: DealSummary = {
  id: 'd1',
  title: 'Куртки для СТО',
  customerId: 'c-1',
  customerName: 'ТОВ «Мрія»',
  legalEntityId: null,
  legalEntityName: null,
  responsibleUserId: 5,
  responsibleName: 'Олена Коваль',
  funnelName: 'Продажі',
  stageName: 'Оплачено',
  total: 12500,
  currency: 'UAH',
  retroBonus: 0,
  salaryBase: 12500,
  result: null,
  openedAt: '2026-12-01T10:00:00Z',
  closedAt: null,
  prepaidOn: null,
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
  fixture.legalEntities = [];
  cleanup();
  vi.clearAllMocks();
  Object.assign(fixture, { items: [], total: undefined, error: undefined, queries: [] });
  Object.assign(fixture, { detail: undefined, importing: false, links: [] });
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

  it('filters by the responsible employee and the opened period, back to page 1', async () => {
    fixture.items = [paid];
    renderPage(['edit'], '/crm/deals?page=2');

    await userEvent.click(screen.getByRole('button', { name: 'Відповідальний' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Петро Шевчук' }));
    expect(lastQuery()).toMatchObject({ page: 1, responsibleUserId: 6 });
    expect(
      screen.getByRole('button', { name: 'Відповідальний: Петро Шевчук' }),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Відкрито від'), { target: { value: '2026-12-01' } });
    fireEvent.change(screen.getByLabelText('Відкрито до'), { target: { value: '2026-12-31' } });
    expect(lastQuery()).toMatchObject({
      page: 1,
      responsibleUserId: 6,
      openedFrom: '2026-12-01',
      openedTo: '2026-12-31',
    });
  });

  it('opens a deal with its lines and comment (SC-07)', async () => {
    fixture.items = [paid];
    const detail: DealDetail = {
      ...paid,
      comment: 'Доставка Новою поштою',
      legalEntityTaxCode: null,
      keepinCrmUpdatedAt: null,
      createdAt: '2026-12-09T10:00:00Z',
      updatedAt: '2026-12-09T10:00:00Z',
      version: 2,
      changedInBrevi: false,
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
    renderPage(['view']);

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

  it('creates a deal of a chosen client with the sum of its lines and opens it (SC-01, SC-03)', async () => {
    fixture.items = [paid];
    fixture.legalEntities = [mal];
    fixture.createDeal.mockReturnValue({ unwrap: () => Promise.resolve({ ...paid, id: 'new-1' }) });
    renderPage(['view', 'create']);

    await userEvent.click(screen.getByRole('button', { name: 'Нова угода' }));
    await userEvent.type(screen.getByRole('textbox', { name: /Назва/ }), 'Халати');
    await userEvent.type(screen.getByRole('combobox', { name: /Клієнт/ }), 'Мр');
    await userEvent.click(await screen.findByRole('option', { name: 'ТОВ «Мрія»' }));
    await userEvent.click(screen.getByRole('button', { name: 'Додати разовий товар' }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Разовий товар 1' }), 'Халат');
    await userEvent.type(screen.getByRole('textbox', { name: /К-сть/ }), '3');
    await userEvent.type(screen.getByRole('textbox', { name: /Ціна за од/ }), '250,5');
    await userEvent.click(screen.getByRole('button', { name: 'Створити угоду' }));

    await waitFor(() => expect(fixture.createDeal).toHaveBeenCalledTimes(1));
    const [{ input, requestId }] = fixture.createDeal.mock.calls[0] as [
      { input: Record<string, unknown>; requestId: string },
    ];
    expect(requestId).toEqual(expect.any(String));
    expect(input).toMatchObject({
      title: 'Халати',
      customerId: 'c-1',
      legalEntityId: 'le-1',
      total: 751.5,
      lines: [{ title: 'Халат', sku: null, quantity: 3, price: 250.5 }],
    });
  });

  it('takes the only legal entity of the client and never guesses between two (CP-004 R-06)', async () => {
    fixture.items = [paid];
    fixture.legalEntities = [mal, product];
    fixture.createDeal.mockReturnValue({ unwrap: () => Promise.resolve({ ...paid, id: 'new-3' }) });
    renderPage(['view', 'create']);

    await userEvent.click(screen.getByRole('button', { name: 'Нова угода' }));
    await userEvent.type(screen.getByRole('textbox', { name: /Назва/ }), 'Халати');
    expect(screen.queryByRole('combobox', { name: 'Юрособа' })).not.toBeInTheDocument();
    await userEvent.type(screen.getByRole('combobox', { name: /Клієнт/ }), 'Мр');
    await userEvent.click(await screen.findByRole('option', { name: 'ТОВ «Мрія»' }));
    const entity = screen.getByRole('combobox', { name: 'Юрособа' });
    expect(entity).toHaveTextContent('Не вказано');
    expect(screen.getByText('У клієнта кілька юросіб — оберіть потрібну.')).toBeInTheDocument();
    await userEvent.click(entity);
    await userEvent.click(await screen.findByRole('option', { name: 'Папір Продакт' }));
    await userEvent.click(screen.getByRole('button', { name: 'Створити угоду' }));

    await waitFor(() => expect(fixture.createDeal).toHaveBeenCalledTimes(1));
    expect(fixture.createDeal.mock.calls[0][0]).toMatchObject({
      input: { customerId: 'c-1', legalEntityId: 'le-2' },
    });
  });

  it('takes products from the catalogue and the client’s КП without quantity and price (правка 24)', async () => {
    fixture.items = [paid];
    fixture.createDeal.mockReturnValue({ unwrap: () => Promise.resolve({ ...paid, id: 'new-2' }) });
    renderPage(['view', 'create']);

    await userEvent.click(screen.getByRole('button', { name: 'Нова угода' }));
    await userEvent.type(screen.getByRole('textbox', { name: /Назва/ }), 'Куртки');
    expect(screen.getByRole('button', { name: 'Додати з КП' })).toBeDisabled();
    await userEvent.type(screen.getByRole('combobox', { name: /Клієнт/ }), 'Мр');
    await userEvent.click(await screen.findByRole('option', { name: 'ТОВ «Мрія»' }));

    await userEvent.click(screen.getByRole('button', { name: 'Додати з каталогу' }));
    await userEvent.click(await screen.findByRole('button', { name: /Куртка «Верде»/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Готово' }));

    await userEvent.click(screen.getByRole('button', { name: 'Додати з КП' }));
    const dialog = await screen.findByRole('dialog', { name: 'Товари з КП' });
    await userEvent.click(within(dialog).getByRole('combobox', { name: 'КП клієнта' }));
    expect(screen.queryByRole('option', { name: /48-9-2026/ })).not.toBeInTheDocument();
    await userEvent.click(await screen.findByRole('option', { name: /47-9-2026/ }));
    await userEvent.click(within(dialog).getByRole('checkbox', { name: 'Шапка' }));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Додати вибрані (1)' }));

    const quantities = screen.getAllByRole('textbox', { name: /К-сть/ }) as HTMLInputElement[];
    expect(quantities.map((input) => input.value)).toEqual(['', '']);
    await userEvent.click(screen.getByRole('button', { name: 'Створити угоду' }));
    expect(fixture.createDeal).not.toHaveBeenCalled();

    const prices = screen.getAllByRole('textbox', { name: /Ціна за од/ });
    await userEvent.type(quantities[0], '10');
    await userEvent.type(prices[0], '850');
    await userEvent.type(quantities[1], '10');
    await userEvent.type(prices[1], '120');
    await userEvent.click(screen.getByRole('button', { name: 'Створити угоду' }));

    await waitFor(() => expect(fixture.createDeal).toHaveBeenCalledTimes(1));
    expect(fixture.createDeal.mock.calls[0][0]).toMatchObject({
      input: {
        total: 9700,
        lines: [
          { title: 'Куртка «Верде»', sku: '0123', quantity: 10, price: 850 },
          { title: 'Шапка', sku: null, quantity: 10, price: 120 },
        ],
      },
    });
  });

  it('keeps the responsible when only the comment changes (правка 27)', async () => {
    fixture.items = [paid];
    fixture.detail = {
      ...detailOf(paid),
      responsibleUserId: null,
      responsibleName: 'Коваль Олена',
    };
    fixture.editDeal.mockReturnValue({ unwrap: () => Promise.resolve(fixture.detail) });
    renderPage(['view', 'edit'], '/crm/deals?deal=d1');

    await userEvent.click(await screen.findByRole('button', { name: 'Редагувати' }));
    expect(screen.getByRole('combobox', { name: 'Відповідальний' })).toHaveTextContent(
      'Олена Коваль',
    );
    await userEvent.type(screen.getByRole('textbox', { name: 'Коментар' }), 'Оплата частинами');
    await userEvent.click(screen.getByRole('button', { name: 'Зберегти' }));

    await waitFor(() => expect(fixture.editDeal).toHaveBeenCalledTimes(1));
    expect(fixture.editDeal.mock.calls[0][0]).toMatchObject({
      input: { responsibleUserId: 5, comment: 'Оплата частинами' },
    });
  });

  it('hides «Нова угода» without «Створювати» (SC-06)', () => {
    fixture.items = [paid];
    renderPage(['view', 'edit']);
    expect(screen.queryByRole('button', { name: 'Нова угода' })).not.toBeInTheDocument();
  });

  it('edits an imported deal and sends its version (SC-04)', async () => {
    fixture.items = [paid];
    fixture.detail = {
      ...paid,
      legalEntityTaxCode: null,
      comment: null,
      keepinCrmUpdatedAt: null,
      createdAt: '2026-12-01T10:00:00Z',
      updatedAt: '2026-12-01T10:00:00Z',
      version: 5,
      changedInBrevi: false,
      lines: [],
    } satisfies DealDetail;
    fixture.editDeal.mockReturnValue({ unwrap: () => Promise.resolve(fixture.detail) });
    renderPage(['view', 'edit'], '/crm/deals?deal=d1');

    await userEvent.click(await screen.findByRole('button', { name: 'Редагувати' }));
    await userEvent.click(screen.getByRole('combobox', { name: 'Етап' }));
    await userEvent.click(await screen.findByRole('option', { name: 'Відвантажено' }));
    await userEvent.click(screen.getByRole('combobox', { name: 'Відповідальний' }));
    await userEvent.click(await screen.findByRole('option', { name: 'Петро Шевчук' }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Ретробонус' }), '500');
    expect(
      (screen.getByRole('textbox', { name: 'Сума для зарплати' }) as HTMLInputElement).value,
    ).toMatch(/^12\s000,00 ₴$/);
    await userEvent.click(screen.getByRole('button', { name: 'Зберегти' }));

    await waitFor(() => expect(fixture.editDeal).toHaveBeenCalledTimes(1));
    expect(fixture.editDeal.mock.calls[0][0]).toMatchObject({
      id: 'd1',
      version: 5,
      input: {
        stageName: 'Відвантажено',
        responsibleUserId: 6,
        retroBonus: 500,
        customerId: 'c-1',
        total: 12500,
        openedAt: paid.openedAt,
      },
    });
  });

  it('makes the first prepayment date the opening date and saves both (DEAL-004 SC-01)', async () => {
    fixture.items = [paid];
    fixture.detail = { ...detailOf(paid), version: 5 };
    fixture.editDeal.mockReturnValue({ unwrap: () => Promise.resolve(fixture.detail) });
    renderPage(['view', 'edit'], '/crm/deals?deal=d1');

    await userEvent.click(await screen.findByRole('button', { name: 'Редагувати' }));
    fireEvent.change(screen.getByLabelText('Дата передоплати'), {
      target: { value: '2026-12-03' },
    });
    expect(screen.getByLabelText('Відкрита')).toHaveValue('2026-12-03');
    fireEvent.change(screen.getByLabelText('Відкрита'), { target: { value: '2026-11-30' } });
    expect(screen.getByText(/Продаж рахується за датою «Відкрита»: листопад/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Зберегти' }));

    await waitFor(() => expect(fixture.editDeal).toHaveBeenCalledTimes(1));
    expect(fixture.editDeal.mock.calls[0][0].input).toMatchObject({
      prepaidOn: '2026-12-03',
      openedAt: '2026-11-29T22:00:00.000Z',
    });
  });

  it('deletes a deal after a confirmation that warns about linked records (DEAL-003 SC-04)', async () => {
    fixture.items = [paid];
    fixture.detail = { ...detailOf(paid), version: 7 };
    fixture.links = [{ kind: 'payments', label: 'Оплати', count: 2 }];
    fixture.deleteDeal.mockReturnValue({ unwrap: () => Promise.resolve(undefined) });
    renderPage(['view', 'delete'], '/crm/deals?deal=d1');

    await userEvent.click(await screen.findByRole('button', { name: 'Видалити' }));
    const dialog = await screen.findByRole('dialog', { name: 'Видалити угоду?' });
    expect(within(dialog).getByText(/До угоди прив’язано: Оплати: 2/)).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Видалити' }));

    await waitFor(() => expect(fixture.deleteDeal).toHaveBeenCalledWith({ id: 'd1', version: 7 }));
  });

  it('offers «Видалити» only with «Видаляти» and «Етапи угод» only with «Редагувати» (DEAL-003 SC-05)', async () => {
    fixture.items = [paid];
    fixture.detail = detailOf(paid);
    renderPage(['view', 'create'], '/crm/deals?deal=d1');

    expect(await screen.findByText('Куртки для СТО', { selector: 'h2' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Видалити' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Етапи угод' })).not.toBeInTheDocument();
  });

  it('saves «Етапи угод» in the typed order (DEAL-003 SC-02)', async () => {
    fixture.items = [paid];
    fixture.saveStages.mockReturnValue({ unwrap: () => Promise.resolve([]) });
    renderPage(['view', 'edit']);

    await userEvent.click(screen.getByRole('button', { name: 'Етапи угод' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Додати етап' }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Етап 3' }), 'Узгодження макету');
    await userEvent.click(screen.getByRole('button', { name: 'Вище: Узгодження макету' }));
    await userEvent.click(screen.getByRole('button', { name: 'Зберегти' }));

    await waitFor(() =>
      expect(fixture.saveStages).toHaveBeenCalledWith([
        'Оплачено',
        'Узгодження макету',
        'Відвантажено',
      ]),
    );
  });
});

function detailOf(summary: DealSummary): DealDetail {
  return {
    ...summary,
    comment: null,
    legalEntityTaxCode: null,
    keepinCrmUpdatedAt: null,
    createdAt: '2026-12-01T10:00:00Z',
    updatedAt: '2026-12-01T10:00:00Z',
    version: 1,
    changedInBrevi: false,
    lines: [],
  };
}
