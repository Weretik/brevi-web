import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { RouterProvider, createMemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import CustomerDetailPage from './customer-detail-page';

import type { CustomerCardAccess } from '../../counterparties.routes';

const fixture = vi.hoisted(() => ({
  customer: {
    publicId: '11111111-1111-4111-8111-111111111111',
    kind: 'organization',
    displayName: 'Synthetic',
    legalName: 'ТОВ «Synthetic»',
    taxIdentity: '12345678',
    ownerId: 22,
    active: true,
    revision: 1,
    updatedAt: '2026-10-26T12:00:00Z',
    keepinCrmId: null,
    contactName: 'Марина',
    phones: [],
    keepinSyncedAt: null,
    activityType: 'Виробництво паперу та картону',
    employeeCount: '40–100',
    responsibleUserId: 17 as number | null,
    responsibleName: 'Олена Коваль' as string | null,
    canEdit: true,
    canMerge: false,
    createdAt: '2021-05-06T08:30:00Z',
    contacts: [],
    externalIdentities: [{ source: 'brevi', type: 'lead', externalId: '9009' }],
  },
  stale: false,
  revise: vi.fn(),
  addNote: vi.fn(),
  editNote: vi.fn(),
  deleteNote: vi.fn(),
  refetch: vi.fn(),
  quoteQueries: [] as unknown[],
}));
vi.mock('@admin/counterparties/data-access', () => ({
  useGetCustomerQuery: () => ({
    data: fixture.customer,
    currentData: fixture.stale ? undefined : fixture.customer,
    isFetching: fixture.stale,
    isLoading: false,
    error: undefined,
    refetch: fixture.refetch,
  }),
  useReviseCustomerMutation: () => [fixture.revise, { isLoading: false }],
  useSaveCustomerContactMutation: () => [vi.fn(), { isLoading: false }],
  useAddCustomerNoteMutation: () => [fixture.addNote, { isLoading: false }],
  useEditCustomerNoteMutation: () => [fixture.editNote, { isLoading: false }],
  useDeleteCustomerNoteMutation: () => [fixture.deleteNote, { isLoading: false }],
  useMergeCustomersMutation: () => [vi.fn(), { isLoading: false }],
  useListCustomersQuery: () => ({ data: undefined, isLoading: false }),
  useGetCustomerResponsiblesQuery: () => ({
    data: [
      { id: 17, name: 'Олена Коваль' },
      { id: 18, name: 'Анастасія Мельник' },
    ],
  }),
  useGetCustomerHistoryQuery: () => ({
    currentData: {
      items: [
        {
          occurredAt: '2026-12-13T12:30:00Z',
          authorUserId: 7,
          authorName: 'Анна Менеджер',
          action: 'Changed',
          subject: null,
          changes: [{ field: 'Назва', from: 'Старе', to: 'Synthetic' }],
        },
        {
          occurredAt: '2026-12-13T07:00:00Z',
          authorUserId: null,
          authorName: 'KeepinCRM',
          action: 'Imported',
          subject: null,
          changes: [],
        },
      ],
      total: 2,
      page: 1,
      pageSize: 20,
    },
    isFetching: false,
    error: undefined,
  }),
  useGetCustomerNamesQuery: () => ({
    currentData: { legalEntities: [], aliases: [] },
    isFetching: false,
    isError: false,
    error: undefined,
  }),
  useSaveLegalEntityMutation: () => [vi.fn(), { isLoading: false }],
  useDeleteLegalEntityMutation: () => [vi.fn(), { isLoading: false }],
  useSaveCustomerAliasMutation: () => [vi.fn(), { isLoading: false }],
  useDeleteCustomerAliasMutation: () => [vi.fn(), { isLoading: false }],
  useGetCustomerFilesQuery: () => ({ currentData: [], isFetching: false, error: undefined }),
  useUploadCustomerFileMutation: () => [vi.fn()],
  useDeleteCustomerFileMutation: () => [vi.fn(), { isLoading: false }],
  customerFileContentUrl: (customerId: string, fileId: string) => `/files/${customerId}/${fileId}`,
  useGetCustomerNotesQuery: () => ({
    currentData: [
      {
        publicId: '33333333-3333-4333-8333-333333333333',
        text: 'Постійний клієнт з 2021',
        source: 'keepincrm',
        writtenAt: '2021-05-06T08:30:00Z',
        authorName: 'Аня',
        editedAt: null,
        editedByName: null,
      },
    ],
    isFetching: false,
    error: undefined,
  }),
}));
vi.mock('@admin/quotes/data-access', () => ({
  useListQuotesQuery: (query: unknown) => {
    fixture.quoteQueries.push(query);
    return {
      data: {
        items: [
          {
            id: 12,
            number: 'КП-1048',
            kind: 'Request',
            status: 'Sent',
            internalName: 'Фартухи для кухні',
            companyName: null,
            responsible: { userId: 1, name: 'Оля' },
            itemsCount: 2,
            updatedAt: '2026-11-20T10:00:00Z',
            lastSentAt: '2026-11-20T10:00:00Z',
            version: 1,
          },
        ],
        total: 7,
      },
      isFetching: false,
      isError: false,
    };
  },
}));
vi.mock('@admin/leads/data-access', () => ({
  useGetCustomerLeadsQuery: () => ({
    currentData: [
      {
        id: 9,
        company: 'Synthetic лід',
        source: 'Manual',
        owner: null,
        convertedAt: '2026-12-30T10:00:00Z',
        convertedBy: { userId: 5, name: 'Оля' },
        note: null,
        calls: [],
      },
    ],
    isError: false,
  }),
}));
vi.mock('@admin/deals/data-access', () => ({
  useGetDealsQuery: () => ({
    data: { items: [], total: 3, totals: [{ currency: 'UAH', count: 3, amount: 12000 }] },
  }),
}));
vi.mock('@admin/accounting/data-access', () => ({
  useGetCustomerSettlementQuery: () => ({
    data: {
      startDate: '2026-12-01',
      openingBalance: {
        customerId: 'c1',
        amountMinor: 0,
        comment: null,
        enteredBy: null,
        enteredAt: null,
        version: 0,
      },
      dealCount: 3,
      dealsMinor: 1_200_000,
      paidMinor: 700_000,
      remainderMinor: 500_000,
      leftOutDealCount: 0,
      leftOutDealsMinor: 0,
    },
  }),
  useGetFinanceTransactionsQuery: (params: { scope: string }) => ({
    data: {
      items: [],
      totals: [
        {
          currency: 'UAH',
          incomeMinor: params.scope === 'Current' ? 500000 : 200000,
          expenseMinor: 0,
          differenceMinor: 0,
        },
      ],
    },
  }),
}));
vi.mock('@admin/production/data-access', () => ({
  useGetProductionOrdersQuery: () => ({ data: { items: [], total: 3 } }),
}));
vi.mock('@admin/tasks/data-access', () => ({
  useListTasksQuery: () => ({ data: { items: [], total: 2 } }),
}));
vi.mock('@admin/embroidery/data-access', () => ({
  useGetEmbroideryCalculationsQuery: () => ({ data: { items: [], total: 1 } }),
}));
vi.mock('@admin/quotes/feature', () => ({
  CustomerQuotes: (props: {
    customerPublicId: string;
    from?: string;
    to?: string;
    onCreate?: () => void;
  }) => (
    <>
      <p>КП клієнта {JSON.stringify(props)}</p>
      {props.onCreate && <button type="button">Нове КП</button>}
    </>
  ),
}));
vi.mock('@admin/production/feature', () => ({ CustomerProductionOrders: () => <p>Цех</p> }));
vi.mock('@admin/tasks/feature', () => ({ CustomerTasks: () => <p>Завдання</p> }));
vi.mock('@admin/telephony/feature', () => ({
  CustomerCalls: ({ customerPublicId }: { customerPublicId: string }) => (
    <p>Дзвінки клієнта {customerPublicId}</p>
  ),
}));
vi.mock('@admin/correspondence/feature', () => ({
  CardLetters: ({ card }: { card: { customerId: string } }) => (
    <p>Листи клієнта {card.customerId}</p>
  ),
}));
vi.mock('@admin/shipping/feature', () => ({
  CustomerShipments: ({ customerPublicId }: { customerPublicId: string }) => (
    <p>Відправки клієнта {customerPublicId}</p>
  ),
}));
vi.mock('@admin/deals/feature', () => ({
  CustomerDeals: ({ customerPublicId }: { customerPublicId: string }) => (
    <p>Угоди клієнта {customerPublicId}</p>
  ),
}));
vi.mock('@admin/embroidery/feature', () => ({ CustomerEmbroidery: () => <p>Вишивка</p> }));
vi.mock('@admin/accounting/feature', () => ({
  CounterpartyFinance: ({ kind, id }: { kind: string; id: string }) => (
    <p>
      Фінанси {kind} {id}
    </p>
  ),
}));

const all: CustomerCardAccess = {
  quotes: true,
  createQuotes: true,
  productionOrders: true,
  tasks: true,
  embroidery: true,
  createEmbroidery: true,
  finance: true,
  deals: true,
  calls: true,
  correspondence: true,
  leads: true,
  shipments: true,
  editCard: true,
  deleteNotes: true,
  taskActions: {
    viewerUserId: 5,
    canSee: true,
    canAdd: true,
    canGive: true,
    canManage: true,
    canComplete: true,
  },
  createProductionOrders: true,
  editReceivables: false,
};

const noRights: CustomerCardAccess = {
  quotes: false,
  createQuotes: false,
  productionOrders: false,
  tasks: false,
  embroidery: false,
  createEmbroidery: false,
  finance: false,
  deals: false,
  calls: false,
  correspondence: false,
  leads: false,
  shipments: false,
  editCard: false,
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

function Where() {
  const location = useLocation();
  return <p>{`${location.pathname} ${JSON.stringify(location.state)}`}</p>;
}

function openCard(access: CustomerCardAccess = all, query = '') {
  const router = createMemoryRouter(
    [
      {
        path: '/crm/counterparties/clients/:customerId',
        element: <CustomerDetailPage access={access} />,
      },
      { path: '/crm/counterparties', element: <p>Клієнтський список</p> },
      { path: '/crm/quotes/:id', element: <Where /> },
    ],
    { initialEntries: [`/crm/counterparties/clients/${fixture.customer.publicId}${query}`] },
  );
  render(<RouterProvider router={router} />);
  return router;
}

afterEach(() => {
  cleanup();
  fixture.quoteQueries = [];
});
beforeEach(() => {
  vi.clearAllMocks();
  fixture.stale = false;
});

describe('client card (CARD-001)', () => {
  it('shows the header, the counts of every linked list and the latest КП', () => {
    openCard();
    expect(screen.getByRole('heading', { level: 1, name: 'Synthetic' })).toBeInTheDocument();
    expect(screen.getByText(/ТОВ «Synthetic» · Код 12345678/)).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Огляд' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('button', { name: 'КП: відкрити список' })).toHaveTextContent('7');
    expect(
      screen.getByRole('button', { name: 'Завдання в цех: відкрити список' }),
    ).toHaveTextContent('3');
    expect(screen.getByText('Фартухи для кухні')).toBeInTheDocument();
    expect(screen.queryByText('До списку клієнтів')).not.toBeInTheDocument();
  });

  it('shows the lead the client came from to those who see «Ліди» (LEAD-003)', () => {
    openCard();
    expect(screen.getByRole('link', { name: 'Synthetic лід' })).toHaveAttribute(
      'href',
      '/crm/leads?lead=9',
    );
    expect(screen.queryByText('9009')).not.toBeInTheDocument();
    cleanup();
    openCard({ ...all, leads: false });
    expect(screen.queryByText('Історія ліда')).not.toBeInTheDocument();
  });

  it('applies one period to every tab and keeps it in the address', () => {
    openCard(all, '?period=custom&from=2026-11-01&to=2026-11-27');
    expect(fixture.quoteQueries[0]).toEqual(
      expect.objectContaining({ from: '2026-11-01', to: '2026-11-27', pageSize: 5 }),
    );
    fireEvent.click(screen.getByRole('button', { name: 'КП: відкрити список' }));
    expect(screen.getByRole('tab', { name: 'КП' })).toHaveAttribute('aria-selected', 'true');
    expect(
      screen.getByText(
        `КП клієнта {"customerPublicId":"${fixture.customer.publicId}","from":"2026-11-01","to":"2026-11-27"}`,
      ),
    ).toBeInTheDocument();
  });

  it('shows only the tabs the user may open, even from a link', () => {
    openCard({ ...all, finance: false, tasks: false, deals: false }, '?tab=finance');
    expect(screen.queryByRole('tab', { name: 'Угоди' })).not.toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: 'Фінанси' })).not.toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: 'Завдання менеджерам' })).not.toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Огляд' })).toHaveAttribute('aria-selected', 'true');
  });

  it('opens «Фінанси» with its own period', () => {
    openCard(all, '?tab=finance');
    expect(screen.getByText(`Фінанси Client ${fixture.customer.publicId}`)).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Період' })).not.toBeInTheDocument();
  });

  it('opens «Дзвінки» of this client for all time', () => {
    openCard(all, '?tab=calls');
    expect(screen.getByRole('tab', { name: 'Дзвінки' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText(`Дзвінки клієнта ${fixture.customer.publicId}`)).toBeInTheDocument();
    expect(screen.getByText('«Дзвінки» показано за весь час.')).toBeInTheDocument();
  });

  it('opens «Листування» of this client for all time and hides it without the right', () => {
    openCard(all, '?tab=letters');
    expect(screen.getByText(`Листи клієнта ${fixture.customer.publicId}`)).toBeInTheDocument();
    expect(screen.getByText('«Листування» показано за весь час.')).toBeInTheDocument();
    cleanup();
    openCard({ ...all, correspondence: false }, '?tab=letters');
    expect(screen.queryByRole('tab', { name: 'Листування' })).not.toBeInTheDocument();
  });

  it('opens «Відправки» of this client for all time', () => {
    openCard(all, '?tab=shipments');
    expect(screen.getByRole('tab', { name: 'Відправки' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText(`Відправки клієнта ${fixture.customer.publicId}`)).toBeInTheDocument();
    expect(screen.getByText('«Відправки» показано за весь час.')).toBeInTheDocument();
  });

  it('opens «Угоди» of this client for all time', () => {
    openCard(all, '?tab=deals');
    expect(screen.getByRole('tab', { name: 'Угоди' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText(`Угоди клієнта ${fixture.customer.publicId}`)).toBeInTheDocument();
    expect(screen.getByText('«Угоди» показано за весь час.')).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Період' })).not.toBeInTheDocument();
  });

  it('shows when the client was created, also for a client from KeepinCRM (CP-002)', () => {
    openCard();
    expect(screen.getByText(/Створено 06\.05\.2021/)).toBeInTheDocument();
  });

  it('shows the activity and the employee range on «Огляд» (таблиця п.61, 62)', () => {
    openCard();
    expect(screen.getByText('Вид діяльності')).toBeInTheDocument();
    expect(screen.getByText('Виробництво паперу та картону')).toBeInTheDocument();
    expect(screen.getByText('Кількість працівників')).toBeInTheDocument();
    expect(screen.getByText('40–100')).toBeInTheDocument();
  });

  it('sends the activity and the range as written from «Редагувати клієнта» (таблиця п.61, 62)', async () => {
    fixture.revise.mockReturnValue({ unwrap: () => Promise.resolve(fixture.customer) });
    openCard();
    fireEvent.click(screen.getByRole('button', { name: 'Редагувати' }));
    const panel = screen.getByRole('dialog', { name: 'Редагувати клієнта' });
    expect(within(panel).getByRole('textbox', { name: /Кількість працівників/ })).toHaveValue(
      '40–100',
    );
    fireEvent.change(within(panel).getByRole('textbox', { name: /Вид діяльності/ }), {
      target: { value: 'Пакування' },
    });
    fireEvent.click(within(panel).getByRole('button', { name: 'Зберегти' }));
    await vi.waitFor(() => expect(fixture.revise).toHaveBeenCalled());
    expect(fixture.revise.mock.calls[0][0].draft).toMatchObject({
      activityType: 'Пакування',
      employeeCount: '40–100',
    });
  });

  it('shows the responsible manager on «Огляд» and sends the one chosen from the list (п.29)', async () => {
    fixture.revise.mockReturnValue({ unwrap: () => Promise.resolve(fixture.customer) });
    openCard();
    expect(screen.getByText('Відповідальний менеджер')).toBeInTheDocument();
    expect(screen.getByText('Олена Коваль')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Редагувати' }));
    const panel = screen.getByRole('dialog', { name: 'Редагувати клієнта' });
    fireEvent.mouseDown(within(panel).getByRole('combobox', { name: /Відповідальний менеджер/ }));
    fireEvent.click(await screen.findByRole('option', { name: 'Анастасія Мельник' }));
    fireEvent.click(within(panel).getByRole('button', { name: 'Зберегти' }));
    await vi.waitFor(() => expect(fixture.revise).toHaveBeenCalled());
    expect(fixture.revise.mock.calls[0][0].draft).toMatchObject({ responsibleUserId: 18 });
  });

  it('offers to link a KeepinCRM responsible that matched no employee (п.29)', () => {
    fixture.customer.responsibleUserId = null;
    fixture.customer.responsibleName = 'Петро Невідомий';
    try {
      openCard();
      fireEvent.click(screen.getByRole('button', { name: 'Редагувати' }));
      expect(
        screen.getByText('З KeepinCRM: «Петро Невідомий». Оберіть співробітника, щоб прив’язати.'),
      ).toBeInTheDocument();
    } finally {
      fixture.customer.responsibleUserId = 17;
      fixture.customer.responsibleName = 'Олена Коваль';
    }
  });

  it('opens «Історія змін» with who changed what and when (CP-002)', () => {
    openCard(all, '?tab=history');
    expect(screen.getByRole('tab', { name: 'Історія змін' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByText('13.12.2026, 14:30 · Анна Менеджер')).toBeInTheDocument();
    expect(screen.getByText('Змінено реквізити')).toBeInTheDocument();
    expect(screen.getByText('Старе')).toBeInTheDocument();
    expect(screen.getByText('Перенесено з KeepinCRM')).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Період' })).not.toBeInTheDocument();
  });

  it('counts the deals against the payments in «Взаєморозрахунки» on «Огляд» (правка 19.12 п.22)', () => {
    openCard(all);
    const block = screen
      .getByRole('heading', { name: 'Взаєморозрахунки' })
      .closest('.MuiCard-root') as HTMLElement;
    expect(within(block).getByText(/12\s000,00/)).toBeInTheDocument();
    expect(within(block).getByText(/^7\s000,00/)).toBeInTheDocument();
    expect(within(block).getByRole('status')).toHaveTextContent(/Клієнт нам винен 5\s000,00/);
  });

  it('edits a note in place and deletes one only with the delete right (правка 19.12 п.3)', async () => {
    fixture.editNote.mockReturnValue({ unwrap: () => Promise.resolve(fixture.customer) });
    openCard(all, '?tab=notes');
    fireEvent.click(screen.getByRole('button', { name: 'Редагувати нотатку' }));
    fireEvent.change(screen.getByLabelText('Текст нотатки'), { target: { value: 'Новий текст' } });
    fireEvent.click(screen.getByRole('button', { name: 'Зберегти' }));
    expect(fixture.editNote).toHaveBeenCalledWith(
      expect.objectContaining({
        noteId: '33333333-3333-4333-8333-333333333333',
        text: 'Новий текст',
        requestId: expect.any(String),
      }),
    );
    expect(await screen.findByRole('button', { name: 'Видалити нотатку' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Видалити нотатку' }));
    expect(screen.getByRole('dialog', { name: 'Видалити нотатку?' })).toBeInTheDocument();
  });

  it('adds a note with one request id per attempt (правка 19.12)', async () => {
    fixture.addNote.mockReturnValue({ unwrap: () => Promise.resolve(fixture.customer) });
    openCard(all, '?tab=notes');
    fireEvent.change(screen.getByLabelText('Нова нотатка'), {
      target: { value: ' Дзвонили, чекають КП ' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Додати нотатку' }));
    expect(fixture.addNote).toHaveBeenCalledWith(
      expect.objectContaining({
        customerId: fixture.customer.publicId,
        text: 'Дзвонили, чекають КП',
        requestId: expect.any(String),
      }),
    );
    expect(await screen.findByLabelText('Нова нотатка')).toHaveValue('');
  });

  it('opens «Нотатки» with the notes from KeepinCRM even without other rights (CP-002)', () => {
    openCard(noRights, '?tab=notes');
    expect(screen.getByText('Постійний клієнт з 2021')).toBeInTheDocument();
    expect(screen.getByText('06.05.2021, 11:30 · Аня · з KeepinCRM')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Видалити нотатку' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Редагувати нотатку' })).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Нова нотатка')).not.toBeInTheDocument();
  });

  it('opens «Файли» for everyone, adding only with the edit right (CP-003)', () => {
    openCard(noRights, '?tab=files');
    expect(screen.getByRole('tab', { name: 'Файли' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Файлів немає.')).toBeInTheDocument();
    expect(screen.queryByText('Додати файли')).not.toBeInTheDocument();
    cleanup();
    openCard(all, '?tab=files');
    expect(screen.getByText('Додати файли')).toBeInTheDocument();
  });

  it('hides «Нова КП» and «Редагувати» without «Створення» of КП and «Редагування» of «Контрагенти»', () => {
    openCard({ ...all, createQuotes: false, editCard: false });
    expect(screen.queryByRole('button', { name: 'Нова КП' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Редагувати' })).not.toBeInTheDocument();
    cleanup();
    openCard({ ...all, createQuotes: false }, '?tab=quotes');
    expect(screen.queryByRole('button', { name: 'Нове КП' })).not.toBeInTheDocument();
    cleanup();
    openCard(all, '?tab=quotes');
    expect(screen.getByRole('button', { name: 'Нове КП' })).toBeInTheDocument();
  });

  it('starts a new КП linked to this client', () => {
    openCard();
    fireEvent.click(screen.getByRole('button', { name: 'Нова КП' }));
    expect(
      screen.getByText(/"customerPublicId":"11111111-1111-4111-8111-111111111111"/),
    ).toBeInTheDocument();
  });

  it('leads back to the client list', async () => {
    openCard();
    fireEvent.click(screen.getByRole('button', { name: /Контрагенти · Клієнти/ }));
    expect(await screen.findByText('Клієнтський список')).toBeInTheDocument();
  });

  it('edits in the side panel and keeps the input after a 409', async () => {
    fixture.revise.mockReturnValue({
      unwrap: () =>
        Promise.reject({ code: 'Conflict', status: 409, message: 'conflict', fieldErrors: {} }),
    });
    openCard();
    fireEvent.click(screen.getByRole('button', { name: 'Редагувати' }));
    const panel = screen.getByRole('dialog', { name: 'Редагувати клієнта' });
    fireEvent.change(within(panel).getByRole('textbox', { name: /Назва клієнта/ }), {
      target: { value: 'Edited synthetic' },
    });
    fireEvent.click(within(panel).getByRole('button', { name: 'Зберегти' }));
    expect(await screen.findByText(/Дані змінилися або запит конфліктує/)).toBeInTheDocument();
    expect(within(panel).getByRole('textbox', { name: /Назва клієнта/ })).toHaveValue(
      'Edited synthetic',
    );
  });

  it('does not expose a cached previous customer while the new route is loading', () => {
    fixture.stale = true;
    openCard();
    expect(screen.getByRole('progressbar', { name: 'Завантаження клієнта' })).toBeInTheDocument();
    expect(screen.queryByText('Synthetic')).not.toBeInTheDocument();
  });
});
