import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import ProductionOrderPage from './production-order-page';

const api = vi.hoisted(() => {
  const order = (seesPrices: boolean, extra: Record<string, unknown> = {}) => ({
    id: 5,
    number: 12,
    status: 'New',
    clientName: 'School 5',
    quoteId: 7,
    quoteNumber: 'КП-7',
    managerName: 'Олена',
    orderDate: '2026-11-04',
    comment: null,
    priceTier: 'Wholesale',
    isTransferred: false,
    copiedFromOrderId: null,
    createdAt: '2026-11-04T10:00:00Z',
    createdByName: 'Олена',
    updatedAt: '2026-11-04T10:00:00Z',
    version: 2,
    permissions: {
      canEdit: true,
      canCopy: true,
      canDelete: seesPrices,
      seesSewingRate: seesPrices,
      seesReportPrice: seesPrices,
      canTrack: seesPrices,
      canClose: false,
      canCancel: true,
      canReopen: false,
      canManageFiles: true,
      canSendTelegram: true,
    },
    cancelReason: null,
    files: [],
    telegram: { status: 'NotSent', sentAt: null, sentByName: null, error: null, ready: true },
    items: [
      {
        id: 3,
        position: 1,
        modelCode: 'MOD-025',
        modelName: 'Куртка',
        fabricCode: 'FAB-1',
        fabricName: 'Оксфорд',
        quantity: 10,
        dueDate: '2099-11-20',
        mainColor: 'чорний',
        additionalColors: [],
        sizesText: null,
        technicalChanges: null,
        comment: null,
        applications: [],
        plannedFabricMeters: 15,
        sewingRate: seesPrices ? 120 : null,
        reportUnitPrice: seesPrices ? 800 : null,
        stages: ['FabricAvailable'],
        currentStage: 'FabricAvailable',
        shippedQuantity: 4,
        shipments: [] as unknown[],
        description: {
          category: 'Куртки',
          season: 'Зима',
          fabricComposition: '100% поліестер',
          fabricDensity: null,
          compositionConfirmed: false,
          composition: [
            {
              purpose: 'Верх',
              materialCode: 'FAB-1',
              materialName: 'Оксфорд',
              color: 'чорний',
              normPerItem: 1.5,
              plan: 15,
              unit: 'Metre',
            },
          ],
        },
      },
    ],
    ...extra,
  });
  const workCard = {
    orderId: 5,
    itemId: 3,
    orderNumber: 12,
    modelName: 'Куртка',
    quantity: 10,
    sewingRate: 120,
    sewn: 4,
    cut: 10,
    overPlanSewn: 1,
    overPlanCut: 0,
    overPlanReasons: ['Зразок'],
    rows: [
      {
        id: 9,
        orderId: 5,
        orderNumber: 12,
        clientName: 'School 5',
        itemId: 3,
        modelName: 'Куртка',
        employeeId: 2,
        employeeName: 'Андреева',
        kind: 'Sewing',
        quantity: 4,
        workDate: '2026-11-04',
        overPlan: false,
        reason: null,
        comment: null,
        rate: 120,
        amount: 480,
        isVoided: false,
        voidedAt: null,
        voidedByName: null,
        voidReason: null,
        createdByName: 'Начальник',
        createdAt: '2026-11-04T10:00:00Z',
      },
    ],
    canRecord: true,
    cannotRecord: null,
    staleRateRows: 0,
    closedRateRows: 0,
    canRecalculate: false,
  };
  return {
    order,
    workCard,
    passports: [] as unknown[],
    current: order(false),
    issued: 0,
    update: vi.fn(),
    stages: vi.fn(),
    ship: vi.fn(),
    confirm: vi.fn(),
    unship: vi.fn(),
    status: vi.fn(),
  };
});

vi.mock('@admin/warehouse/data-access', () => {
  const mutation = () => () => [
    () => ({ unwrap: () => Promise.resolve(undefined) }),
    { isLoading: false },
  ];
  return {
    useGetItemFabricQuery: () => ({
      data: {
        orderId: 5,
        itemId: 3,
        orderNumber: 12,
        clientName: 'School 5',
        modelName: 'Куртка',
        orderVersion: 2,
        isOpen: true,
        fabricCode: 'FAB-1',
        fabricName: 'Оксфорд',
        quantity: 10,
        hasNorm: true,
        planVersion: 0,
        planMissing: null,
        plan: [
          {
            fabricCode: 'FAB-1',
            color: 'чорний',
            colorKey: 'чорний',
            layer: 'Upper',
            planned: 15,
            covered: 0,
            issued: api.issued,
            reserved: 15,
            stockId: 1,
            stockMeters: 10,
            stockAvailable: -5,
            missing: 15,
            returned: 0,
            consumed: api.issued,
            cutPlan: 0,
            overuse: Math.max(0, api.issued - 15),
          },
        ],
        issued: api.issued,
        issues: [],
        canIssue: api.current.permissions.canTrack,
        cut: 0,
        returned: 0,
        pairs: [],
        canReturn: false,
        outside: [],
      },
      isLoading: false,
    }),
    useGetFabricStockQuery: () => ({ data: undefined, isFetching: false }),
    useIssueFabricToItemMutation: mutation(),
    useRefreshItemFabricPlanMutation: mutation(),
    useVoidFabricMovementMutation: mutation(),
    useReverseFabricMovementMutation: mutation(),
    useEditFabricMovementMutation: mutation(),
    useGetFabricStockChoicesQuery: () => ({ data: undefined, isFetching: false }),
    useReturnItemFabricMutation: mutation(),
  };
});

vi.mock('@admin/production/data-access', () => {
  const mutation = (fn: (arg: unknown) => unknown) => () => [
    (arg: unknown) => ({ unwrap: () => Promise.resolve(fn(arg)) }),
    { isLoading: false },
  ];
  return {
    useGetProductionColorsQuery: () => ({ data: ['Чорний'] }),
    useGetProductionEmbroideriesQuery: () => ({ data: [], isFetching: false }),
    useGetProductionOrderQuery: () => ({ data: api.current, isLoading: false, refetch: vi.fn() }),
    useGetProductionOrderHistoryQuery: () => ({
      data: [
        {
          id: 1,
          itemId: 3,
          itemName: 'Куртка',
          field: 'Кількість',
          before: '8',
          after: '10',
          actorName: 'Олена',
          at: '2026-11-04T11:00:00Z',
        },
      ],
      isLoading: false,
      isFetching: false,
    }),
    useUpdateProductionOrderMutation: mutation((arg) => {
      api.update(arg);
      return api.current;
    }),
    useCopyProductionOrderMutation: mutation(() => ({ id: 6, number: 13 })),
    useDeleteProductionOrderMutation: mutation(() => undefined),
    useSetProductionItemStagesMutation: mutation((arg) => {
      api.stages(arg);
      return api.current;
    }),
    useCreateProductionShipmentMutation: mutation((arg) => {
      api.ship(arg);
      return api.current;
    }),
    useConfirmProductionShipmentMutation: mutation((arg) => {
      api.confirm(arg);
      return api.current;
    }),
    useCancelProductionShipmentMutation: mutation((arg) => {
      api.unship(arg);
      return api.current;
    }),
    useChangeProductionOrderStatusMutation: mutation((arg) => {
      api.status(arg);
      return api.current;
    }),
    useUploadProductionOrderFileMutation: mutation(() => api.current),
    useDeleteProductionOrderFileMutation: mutation(() => api.current),
    useSendProductionOrderTelegramMutation: mutation(() => api.current),
    useCachedItemWork: () => [api.workCard],
    useGetProductionItemWorkQuery: () => ({
      data: api.workCard,
      isLoading: false,
    }),
    useGetWorkChoicesQuery: () => ({ data: undefined, isFetching: false }),
    useVoidProductionWorkMutation: mutation(() => undefined),
    useRecalculateProductionWorkMutation: mutation(() => api.workCard),
    useGetProductionOrderPassportsQuery: (_id: number, options: { skip: boolean }) => ({
      data: options.skip ? undefined : api.passports,
      isFetching: false,
      error: undefined,
    }),
    fetchProductionItemPassport: () => Promise.resolve(new Blob(['%PDF'])),
    renderPassportPages: () => Promise.resolve([{ url: 'data:image/png;base64,AA' }]),
  };
});

afterEach(cleanup);

const openTab = (name: string) => fireEvent.click(screen.getByRole('tab', { name }));

const openMore = () => fireEvent.click(screen.getByRole('button', { name: 'Ще дії' }));

const renderPage = (search = '') => {
  // The question about unsaved changes needs a data router, as in the app.
  const router = createMemoryRouter(
    [
      { path: '/production/orders/:id', element: <ProductionOrderPage /> },
      { path: '/production/orders', element: <p>Список завдань</p> },
    ],
    { initialEntries: [`/production/orders/5${search}`] },
  );
  render(<RouterProvider router={router} />);
  return router;
};

const itemCard = () => screen.getByRole('region', { name: /^Позиція \d+ з \d+:/ });
const stageButton = (name: string) => within(itemCard()).getByRole('button', { name });
/** The page behind a dialog is hidden from roles until the dialog has faded out. */
const dialogClosed = () => waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
const twoItems = (seesPrices = true, extra: Record<string, unknown> = {}) => {
  const [first] = api.order(seesPrices).items;
  return api.order(seesPrices, {
    items: [first, { ...first, id: 4, position: 2, modelName: 'Штани' }],
    ...extra,
  });
};
const file = (id: number, itemId: number | null, kind: string, name: string) => ({
  id,
  itemId,
  kind,
  name,
  contentType: 'application/pdf',
  bytes: 2048,
  url: `https://cdn.test/${id}`,
  isOldLink: false,
  createdByName: 'Олена',
  createdAt: '2026-11-04T10:00:00Z',
});

describe('ProductionOrderPage print', () => {
  const passport = (hasPassport: boolean) => [
    {
      itemId: 3,
      position: 1,
      modelCode: 'MOD-025',
      modelName: 'Куртка',
      hasPassport,
      fileName: hasPassport ? 'ВЕРДЕ 246-247 — паспорт моделі.pdf' : null,
      pageCount: hasPassport ? 1 : null,
    },
  ];

  it('shows the preview first and prints the task from it', () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    api.current = api.order(false);
    renderPage();
    expect(document.querySelector('.production-order-print')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Роздрукувати/ }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Друк завдання' }));
    expect(print).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog', { name: 'Друк завдання · № 12' })).toBeTruthy();
    print.mockImplementation(() => {
      expect(document.querySelector('.production-order-print')).not.toBeNull();
    });
    fireEvent.click(screen.getByRole('button', { name: 'Друкувати' }));
    expect(print).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Скасувати' }));
    expect(document.querySelector('.production-order-print')).toBeNull();
    print.mockRestore();
  });

  it('puts the model passport after the sheet of its item', async () => {
    api.current = api.order(false);
    api.passports = passport(true);
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: /Роздрукувати/ }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Друк завдання + паспорт моделі' }));
    expect(
      (await screen.findAllByText('Паспорт моделі: ВЕРДЕ 246-247 · 1 стор.')).length,
    ).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: 'Друкувати' })).not.toHaveProperty('disabled', true);
  });

  it('names a model without a passport and still prints the task', () => {
    api.current = api.order(false);
    api.passports = passport(false);
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: /Роздрукувати/ }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Друк завдання + паспорт моделі' }));
    expect(screen.getByRole('alert').textContent).toContain(
      'Для моделі «Куртка» (MOD-025) немає паспорта.',
    );
    expect(screen.getByRole('button', { name: 'Друкувати' })).not.toHaveProperty('disabled', true);
  });
});

describe('ProductionOrderPage', () => {
  it('shows the facts strip without empty fields and marks only a late item', () => {
    api.current = api.order(false, { comment: null });
    renderPage();
    expect(screen.getByLabelText('Про завдання')).toBeTruthy();
    expect(screen.queryByText('Коментар')).toBeNull();
    expect(screen.queryByText(/Прострочено/)).toBeNull();
    expect(within(screen.getByLabelText('Про завдання')).getByText('4 / 10')).toBeTruthy();
    cleanup();
    api.current = api.order(false, {
      items: [{ ...api.order(false).items[0], dueDate: '2020-01-01' }],
    });
    renderPage();
    expect(screen.getByText(/Прострочено: «Куртка» мала бути готова 01\.01\.2020/)).toBeTruthy();
  });

  it('does not show a message already sent to the workshop', () => {
    api.current = api.order(false, {
      telegram: {
        status: 'Sent',
        sentAt: '2026-11-04T10:00:00Z',
        sentByName: 'Олена',
        error: null,
        ready: true,
      },
    });
    renderPage();
    expect(screen.queryByText(/Надіслано в цех/)).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Telegram' })).toBeNull();
  });

  it('hides prices and «Видалити» from a manager', () => {
    api.current = api.order(false);
    renderPage();
    expect(screen.getByRole('heading', { name: 'Завдання № 12' })).toBeTruthy();
    openMore();
    expect(screen.queryByRole('menuitem', { name: 'Видалити' })).toBeNull();
    expect(screen.queryByText('Розцінка пошиття')).toBeNull();
    expect(screen.queryByText('Ціна для звіту')).toBeNull();
  });

  it('shows the owner no report price but lets them delete', () => {
    api.current = api.order(true);
    renderPage();
    expect(screen.queryByText('Ціна для звіту')).toBeNull();
    expect(screen.queryByText('Ціна з КП для звіту')).toBeNull();
    openMore();
    expect(screen.getByRole('menuitem', { name: 'Видалити' })).toBeTruthy();
  });

  it('saves an edited item and shows «Історія змін»', async () => {
    api.current = api.order(false);
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: 'Редагувати позицію' }));
    fireEvent.change(await screen.findByLabelText(/Кількість, шт\./, {}, { timeout: 3000 }), {
      target: { value: '11' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Зберегти' }));
    expect(
      await within(itemCard()).findByText('Зміни збережено.', {}, { timeout: 3000 }),
    ).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(api.update.mock.calls[0][0]).toMatchObject({
      id: 5,
      body: { version: 2, items: [{ id: 3, sewingRate: null, details: { quantity: 11 } }] },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Закрити панель' }));
    expect(screen.getByRole('tab', { name: 'Опис' })).toBeTruthy();
    openMore();
    fireEvent.click(screen.getByRole('menuitem', { name: 'Історія змін' }));
    expect(await screen.findByText('Куртка: Кількість')).toBeTruthy();
  });

  it('lets the head of the workshop tick a stage and ship the rest', async () => {
    api.current = api.order(true);
    renderPage();
    api.stages.mockClear();
    fireEvent.click(stageButton('Крій'));
    expect(api.stages).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Відмітити' }));
    expect(api.stages).toHaveBeenCalledWith({
      id: 5,
      itemId: 3,
      version: 2,
      stages: ['FabricAvailable', 'Cutting'],
    });

    await dialogClosed();
    openTab('Відвантаження');
    fireEvent.click(await screen.findByRole('button', { name: /Відвантажити позицію 1/ }));
    expect(await screen.findByDisplayValue('6', {}, { timeout: 3000 })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Зберегти' }));
    expect(
      await within(itemCard()).findByText('Відвантаження записано.', {}, { timeout: 3000 }),
    ).toBeTruthy();
    expect(api.ship.mock.calls[0][0]).toMatchObject({
      id: 5,
      itemId: 3,
      body: { version: 2, quantity: 6, comment: null },
    });
  });

  it('gives the pieces of an old unconfirmed shipment in place', async () => {
    const order = api.order(true);
    api.current = {
      ...order,
      items: order.items.map((item) => ({ ...item, shipmentUnconfirmed: true })),
    };
    api.ship.mockClear();
    renderPage();
    expect(screen.getByText('Кількість не вказана')).toBeTruthy();
    openTab('Відвантаження');
    fireEvent.click(await screen.findByRole('button', { name: /Вказати кількість позицію 1/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Зберегти' }));
    expect(
      await within(itemCard()).findByText(
        'Кількість відвантаження вказано.',
        {},
        { timeout: 3000 },
      ),
    ).toBeTruthy();
    expect(api.confirm.mock.calls[0][0]).toMatchObject({ id: 5, itemId: 3, body: { version: 2 } });
    expect(api.ship).not.toHaveBeenCalled();
  });

  it('ticks the next stage from the row only after a confirmation', async () => {
    api.stages.mockClear();
    api.current = api.order(true);
    renderPage();
    expect(screen.getByRole('img', { name: 'Етап: Тканина в наявності (2 з 7)' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Далі: Крій, позиція 1: Куртка' }));
    expect(api.stages).not.toHaveBeenCalled();
    expect(screen.getByText('Позиція 1 «Куртка»: етап «Крій».')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Відмітити' }));
    expect(api.stages).toHaveBeenCalledWith({
      id: 5,
      itemId: 3,
      version: 2,
      stages: ['FabricAvailable', 'Cutting'],
    });
  });

  it('leaves «Нанесення» out of an item without applications', () => {
    api.current = api.order(true);
    renderPage();
    expect(within(itemCard()).queryByRole('button', { name: 'Нанесення' })).toBeNull();
    expect(stageButton('Пошив')).toBeTruthy();
  });

  it('shows stages to a manager without letting them tick', () => {
    api.current = api.order(false);
    renderPage();
    expect(screen.queryByRole('button', { name: /^Далі/ })).toBeNull();
    openTab('Відвантаження');
    expect(screen.getByRole('group', { name: 'Етапи: Куртка' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Крій' })).toBeNull();
    expect(screen.queryByRole('button', { name: /Відвантажити позицію/ })).toBeNull();
  });

  it('shows the fabric plan of an item and lets only the workshop record its actual usage', () => {
    api.current = api.order(false);
    renderPage();
    openTab('Тканина');
    expect(screen.getByRole('table', { name: 'План тканини' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Додати витрату' })).toBeNull();
    cleanup();
    api.current = api.order(true);
    renderPage();
    openTab('Тканина');
    expect(screen.getByRole('button', { name: 'Додати витрату' })).toBeTruthy();
  });

  it('shows the work of an item to the workshop only', () => {
    api.current = api.order(false);
    renderPage();
    expect(screen.queryByRole('tab', { name: 'Робота' })).toBeNull();
    expect(screen.queryByText(/Пошито 4 з 10/)).toBeNull();
    cleanup();
    api.current = api.order(true);
    renderPage();
    openTab('Робота');
    expect(screen.getByText(/Пошито 4 з 10 · покроєно 10 з 10/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Додати роботу' })).toBeTruthy();
    expect(screen.getByRole('columnheader', { name: 'ЗП' })).toBeTruthy();
    expect(screen.getByText('480,00 грн')).toBeTruthy();
    expect(screen.getByRole('alert').textContent).toContain(
      'Понад завдання: пошито 1 шт. Причина: Зразок.',
    );
    expect(screen.getByText(/ЗП за місяцями:/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Скасувати запис роботи Андреева/ }));
    expect(screen.getByText('Скасувати запис роботи?')).toBeTruthy();
  });

  it('opens on «Опис» with the five tabs in order and the saved composition', () => {
    api.current = api.order(true);
    renderPage();
    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
      'Опис',
      'Робота',
      'Тканина',
      'Файли',
      'Відвантаження',
    ]);
    expect(screen.queryByRole('tab', { name: 'Деталі' })).toBeNull();
    expect(screen.getByRole('table', { name: 'Збережена комплектація' })).toBeTruthy();
    expect(screen.getByText('Склад збереженого КП не підтверджено')).toBeTruthy();
    expect(screen.getAllByText('Куртки').length).toBeGreaterThan(0);
    expect(screen.getByText(/Розцінка пошиття/)).toBeTruthy();
  });

  it('hides the rate and the work tab from a manager', () => {
    api.current = api.order(false);
    renderPage();
    expect(screen.queryByText('Розцінка пошиття')).toBeNull();
    expect(screen.queryByRole('tab', { name: 'Робота' })).toBeNull();
  });

  it('shows only the files of the item on «Файли» and the shared ones in the page block', () => {
    api.current = twoItems(false, {
      files: [
        file(1, 3, 'Sizes', 'Розміри.pdf'),
        file(2, 3, 'Extra', 'Акт позиції.pdf'),
        file(3, 4, 'Sizes', 'Розміри штанів.pdf'),
        file(4, null, 'Extra', 'Договір.pdf'),
      ],
    });
    renderPage();
    openTab('Файли 2');
    const tab = within(screen.getByRole('tabpanel'));
    expect(tab.getByRole('list', { name: 'Файли позиції: Куртка' }).textContent).toContain(
      'Розміри.pdf',
    );
    expect(tab.getByRole('list', { name: 'Інші документи: Куртка' }).textContent).toContain(
      'Акт позиції.pdf',
    );
    expect(tab.queryByRole('link', { name: 'Договір.pdf' })).toBeNull();
    expect(tab.queryByRole('link', { name: 'Розміри штанів.pdf' })).toBeNull();
    expect(
      within(screen.getByRole('list', { name: 'Файли завдання' })).getByRole('link', {
        name: 'Договір.pdf',
      }),
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Додати файл до завдання' })).toBeTruthy();
    expect(tab.getByRole('button', { name: 'Додати файл до позиції' })).toBeTruthy();

    fireEvent.click(tab.getByRole('button', { name: 'Додатковий файл' }));
    expect(tab.queryByRole('link', { name: 'Розміри.pdf' })).toBeNull();
    expect(tab.getByRole('link', { name: 'Акт позиції.pdf' })).toBeTruthy();
  });

  it('shows sewn and fabric plan/fact on the item row and the sewn fact in the strip', () => {
    api.issued = 17;
    api.current = api.order(true);
    renderPage();
    const row = screen.getByRole('row', { name: 'Відкрити позицію 1: Куртка' });
    expect(within(row).getAllByText('4 / 10')).toHaveLength(2);
    expect(within(row).getByText('крій 10 / 10')).toBeTruthy();
    expect(within(row).getByText('понад завдання: пошито 1 шт.')).toBeTruthy();
    expect(within(row).getByText('15 м / 17 м').getAttribute('class')).toBeTruthy();
    expect(within(row).getByText(/перевитрата 2 м/)).toBeTruthy();
    expect(within(screen.getByLabelText('Про завдання')).getByText('Пошито')).toBeTruthy();
    api.issued = 0;
  });

  it('keeps a failed Telegram message on the card with its reason', () => {
    api.current = api.order(false, {
      telegram: {
        status: 'Failed',
        sentAt: null,
        sentByName: null,
        error: 'chat not found',
        ready: true,
      },
    });
    renderPage();
    expect(screen.getByText(/не надіслано: chat not found/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Надіслати ще раз' })).toBeTruthy();
  });

  it('asks for a reason before cancelling', async () => {
    api.current = api.order(false);
    renderPage();
    openMore();
    fireEvent.click(screen.getByRole('menuitem', { name: 'Скасувати' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Скасувати завдання' }));
    expect(await screen.findByText('Вкажіть причину скасування.')).toBeTruthy();
    expect(api.status).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText(/Причина/), { target: { value: 'Клієнт відмовився' } });
    fireEvent.click(screen.getByRole('button', { name: 'Скасувати завдання' }));
    expect(await screen.findByText('Завдання скасовано.', {}, { timeout: 3000 })).toBeTruthy();
    expect(api.status).toHaveBeenCalledWith({
      id: 5,
      version: 2,
      action: 'cancel',
      reason: 'Клієнт відмовився',
    });
  });

  it('shows the first item under the table and switches it by a click on a row', () => {
    api.current = twoItems();
    const router = renderPage();
    expect(screen.getByRole('heading', { name: 'Позиція 1 з 2: Куртка' })).toBeTruthy();
    openTab('Тканина');
    const second = screen.getByRole('row', { name: 'Відкрити позицію 2: Штани' });
    fireEvent.click(second);
    expect(screen.getByRole('heading', { name: 'Позиція 2 з 2: Штани' })).toBeTruthy();
    expect(second.getAttribute('aria-current')).toBe('true');
    expect(screen.getByRole('tab', { name: 'Тканина' }).getAttribute('aria-selected')).toBe('true');
    expect(router.state.location.search).toBe('?item=4&tab=fabric');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('opens an old link to «Стадії» on «Відвантаження»', () => {
    api.current = twoItems();
    renderPage('?item=4&tab=stages');
    expect(screen.getByRole('heading', { name: 'Позиція 2 з 2: Штани' })).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Відвантаження' }).getAttribute('aria-selected')).toBe(
      'true',
    );
  });

  it('goes back to an earlier stage, or changes only its tick', async () => {
    const order = api.order(true);
    api.current = {
      ...order,
      items: order.items.map((item) => ({
        ...item,
        stages: ['Cutting', 'Sewing'],
        currentStage: 'Sewing',
      })),
    };
    renderPage();
    api.stages.mockClear();
    fireEvent.click(stageButton('Крій'));
    expect(screen.getByText('Повернути на етап?')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Повернути' }));
    expect(api.stages.mock.calls[0][0]).toMatchObject({ stages: ['Cutting'] });
    await dialogClosed();
    fireEvent.click(stageButton('Крій'));
    fireEvent.click(screen.getByRole('button', { name: 'Лише зняти цю відмітку' }));
    expect(api.stages.mock.calls[1][0]).toMatchObject({ stages: ['Sewing'] });
  });

  it('asks for the quantity at once on «Фактично відвантажено», and says «Завершити» at the end', () => {
    const [item] = api.order(true).items;
    api.current = api.order(true, {
      items: [
        { ...item, stages: ['Ready'], currentStage: 'Ready' },
        {
          ...item,
          id: 4,
          position: 2,
          modelName: 'Штани',
          shippedQuantity: 10,
          stages: ['Shipped'],
          currentStage: 'Shipped',
        },
      ],
    });
    renderPage('?item=4');
    api.stages.mockClear();
    fireEvent.click(
      screen.getByRole('button', { name: 'Далі: Фактично відвантажено, позиція 1: Куртка' }),
    );
    expect(screen.getByRole('heading', { name: 'Позиція 1 з 2: Куртка' })).toBeTruthy();
    expect(within(itemCard()).getByDisplayValue('6')).toBeTruthy();
    expect(api.stages).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Завершити, позиція 2: Штани' })).toBeTruthy();
  });

  it('asks before unsaved changes are lost by another item, a tab or leaving the page', async () => {
    api.current = twoItems();
    const router = renderPage();
    const type = () => {
      fireEvent.click(stageButton('Фактично відвантажено'));
      fireEvent.change(within(itemCard()).getByDisplayValue('6'), { target: { value: '2' } });
    };
    type();
    fireEvent.click(screen.getByRole('row', { name: 'Відкрити позицію 2: Штани' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Залишитись' }));
    await dialogClosed();
    expect(within(itemCard()).getByDisplayValue('2')).toBeTruthy();

    openTab('Тканина');
    fireEvent.click(await screen.findByRole('button', { name: 'Не зберігати' }));
    expect(screen.queryByDisplayValue('2')).toBeNull();
    await dialogClosed();
    expect(screen.getByRole('tabpanel', { name: 'Тканина' })).toBeTruthy();

    type();
    fireEvent.click(screen.getByRole('button', { name: 'До списку' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Не зберігати' }));
    expect(await screen.findByText('Список завдань')).toBeTruthy();
    expect(router.state.location.pathname).toBe('/production/orders');
  });

  it('asks before it cancels a shipment', async () => {
    const order = api.order(true);
    api.current = {
      ...order,
      items: order.items.map((item) => ({
        ...item,
        shipments: [
          {
            id: 8,
            quantity: 4,
            shippedOn: '2026-11-10',
            comment: null,
            createdByName: 'Начальник',
            createdAt: '2026-11-10T10:00:00Z',
          },
        ],
      })),
    };
    api.unship.mockClear();
    renderPage('?tab=shipments');
    fireEvent.click(screen.getByRole('button', { name: /Скасувати відвантаження 4 шт\./ }));
    expect(api.unship).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Скасувати відвантаження' }));
    await dialogClosed();
    expect(await within(itemCard()).findByText('Відвантаження скасовано.')).toBeTruthy();
    expect(api.unship).toHaveBeenCalledWith({ id: 5, shipmentId: 8, version: 2 });
  });
});
