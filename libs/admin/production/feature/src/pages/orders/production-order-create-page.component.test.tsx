import { defaultDueDate, todayIso } from '@admin/production/model';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import ProductionOrderCreatePage from './production-order-create-page';

const api = vi.hoisted(() => ({
  create: vi.fn(),
  upload: vi.fn(),
  draft: {
    quoteId: 7,
    number: 'КП-7',
    clientName: 'School 5',
    customer: { publicId: 'card-school-5', name: 'School 5' } as {
      publicId: string;
      name: string;
    } | null,
    managerName: 'Олена',
    items: [
      {
        quoteItemId: 11,
        name: 'Куртка',
        modelCode: 'MOD-025',
        norm: {
          oneColor: 1.5,
          twoColorsMain: null,
          twoColorsAdditional: null,
          threeColorsMain: null,
          threeColorsAdditional1: null,
          threeColorsAdditional2: null,
        },
        options: [
          {
            optionId: 21,
            title: 'Основна',
            fabricCode: 'FAB-1',
            fabricName: 'Оксфорд',
            retail: null,
            wholesale: null,
            large: null,
            sewingRate: null,
            layers: [{ purpose: 'Підкладка', code: 'FAB-40', name: 'Підкладка', perItem: 1 }],
          },
        ],
      },
    ],
    embroideries: [],
  },
}));

vi.mock('@admin/production/data-access', () => ({
  useGetProductionColorsQuery: () => ({ data: ['Чорний', 'Синій'] }),
  useGetProductionEmbroideriesQuery: () => ({ data: [], isFetching: false }),
  useGetProductionQuoteSourcesQuery: () => ({
    data: [
      {
        id: 7,
        number: 'КП-7',
        clientName: 'School 5',
        responsibleName: 'Олена',
        lastSentAt: null,
        ordersCount: 0,
      },
    ],
    isLoading: false,
    isFetching: false,
  }),
  useGetProductionQuoteDraftQuery: (_id: number, options: { skip: boolean }) => ({
    data: options.skip ? undefined : api.draft,
    isLoading: false,
    isFetching: false,
  }),
  useUploadProductionOrderFileMutation: () => [
    (args: unknown) => ({ unwrap: () => api.upload(args) }),
    { isLoading: false },
  ],
  useCreateProductionOrderMutation: () => [
    (body: unknown) => ({
      unwrap: () => {
        api.create(body);
        return Promise.resolve({ id: 99, number: 30, items: [{ id: 501 }] });
      },
    }),
    { isLoading: false },
  ],
}));

vi.mock('@admin/counterparties/data-access', () => ({
  useListCustomersQuery: (args: { search: string }, options: { skip: boolean }) => ({
    data: options.skip
      ? undefined
      : {
          rows: [{ publicId: 'card-geo', displayName: 'Геофізика ТОВ' }].filter((x) =>
            x.displayName.toLowerCase().includes(args.search.toLowerCase()),
          ),
        },
    isFetching: false,
  }),
}));

vi.mock('@admin/warehouse/data-access', () => ({
  useGetFabricAvailabilityQuery: (asks: string[]) => ({
    data: asks.map((ask) => ({
      fabricCode: ask.split('|')[0],
      color: ask.split('|')[1],
      stock: 80,
      reserved: 50,
      free: 30,
    })),
    isLoading: false,
    isFetching: false,
    error: undefined,
  }),
}));

afterEach(() => {
  cleanup();
  api.create.mockReset();
  api.upload.mockReset();
  api.draft.customer = { publicId: 'card-school-5', name: 'School 5' };
});

const renderPage = (canCreate = true, entry = '/production/orders/new') =>
  render(
    <MemoryRouter initialEntries={[entry]}>
      <Routes>
        <Route
          path="/production/orders/new"
          element={
            <ProductionOrderCreatePage useOrderActor={() => ({ canCreate, canImport: false })} />
          }
        />
        <Route path="/production/orders/:id" element={<p>Картка завдання</p>} />
        <Route path="/production/orders" element={<p>Список завдань</p>} />
      </Routes>
    </MemoryRouter>,
  );

describe('ProductionOrderCreatePage', () => {
  const pickQuote = async () => {
    renderPage(true, '/production/orders/new?quote=7');
    await screen.findByRole('button', { name: 'Додати товар' });
  };

  const addItem = async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Додати товар' }));
    fireEvent.click(await screen.findByRole('button', { name: /MOD-025 · Куртка/ }));
    return within(await screen.findByRole('group', { name: 'MOD-025 · Куртка' }));
  };

  const fill = async (card: ReturnType<typeof within>, quantity = '10') => {
    fireEvent.change(card.getByLabelText(/Кількість, шт\./), { target: { value: quantity } });
    fireEvent.change(card.getByLabelText(/Основний колір/), { target: { value: 'чор' } });
    fireEvent.click(await screen.findByRole('option', { name: 'Чорний' }));
  };

  it('opens with no items, adds one with «Додати товар» and sends it only from the preview', async () => {
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: /КП-7 · School 5/ }));
    await screen.findByRole('button', { name: 'Додати товар' });
    expect(screen.queryByRole('group', { name: 'MOD-025 · Куртка' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Попередній перегляд' })).toHaveProperty(
      'disabled',
      true,
    );

    const card = await addItem();
    fireEvent.click(screen.getByRole('button', { name: 'Попередній перегляд' }));
    expect(await screen.findByText('Кількість — ціле число від 1.')).toBeTruthy();
    expect(screen.queryByText(/Це попередній перегляд/)).toBeNull();

    fireEvent.change(card.getByLabelText(/Готово до/), { target: { value: '2026-11-20' } });
    await fill(card);
    fireEvent.click(screen.getByRole('button', { name: 'Попередній перегляд' }));
    expect(await screen.findByText(/Це попередній перегляд/)).toBeTruthy();
    expect(screen.getByText('ЗАВДАННЯ НА ВИРОБНИЦТВО')).toBeTruthy();
    expect(api.create).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Повернутися до редагування' }));
    const again = within(await screen.findByRole('group', { name: 'MOD-025 · Куртка' }));
    expect((again.getByLabelText(/Кількість, шт\./) as HTMLInputElement).value).toBe('10');

    fireEvent.click(screen.getByRole('button', { name: 'Попередній перегляд' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Відправити в цех' }));
    expect(await screen.findByText('Картка завдання')).toBeTruthy();
    expect(api.create).toHaveBeenCalledTimes(1);
    expect(api.create.mock.calls[0][0]).toMatchObject({
      quoteId: 7,
      customerPublicId: 'card-school-5',
      requestId: expect.any(String),
      items: [
        {
          quoteItemId: 11,
          quoteOptionId: 21,
          details: { quantity: 10, mainColor: 'Чорний', dueDate: '2026-11-20' },
        },
      ],
    });
  });

  it('asks for a client card when the КП client was typed by hand and sends the picked card', async () => {
    api.draft.customer = null;
    await pickQuote();
    expect(screen.getByText(/КП прив’яжеться до цієї картки/)).toBeTruthy();
    await fill(await addItem());
    fireEvent.click(screen.getByRole('button', { name: 'Попередній перегляд' }));
    expect(await screen.findByText('Оберіть клієнта зі списку контрагентів.')).toBeTruthy();
    expect(screen.queryByText(/Це попередній перегляд/)).toBeNull();

    fireEvent.change(screen.getByRole('combobox', { name: /Клієнт/ }), {
      target: { value: 'геоф' },
    });
    fireEvent.click(await screen.findByRole('option', { name: 'Геофізика ТОВ' }));
    fireEvent.click(screen.getByRole('button', { name: 'Попередній перегляд' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Відправити в цех' }));
    expect(await screen.findByText('Картка завдання')).toBeTruthy();
    expect(api.create.mock.calls[0][0]).toMatchObject({ customerPublicId: 'card-geo' });
  });

  it('starts with the due date 28 working days ahead, a counter, no bulk block and no «Ціна для звіту»', async () => {
    await pickQuote();
    const card = await addItem();
    expect((card.getByLabelText(/Готово до/) as HTMLInputElement).value).toBe(
      defaultDueDate(todayIso()),
    );
    expect(screen.queryByLabelText(/Ціна для звіту/)).toBeNull();
    expect(screen.queryByRole('group', { name: 'Для всіх позицій' })).toBeNull();
    expect(screen.queryByLabelText('Основний колір', { selector: '#bulk-color' })).toBeNull();
    expect(screen.getByText('Заповнено 0 з 1')).toBeTruthy();
    await fill(card, '4');
    expect(screen.getByText('Заповнено 1 з 1')).toBeTruthy();
  });

  it('takes an item out of the task and offers it again, without changing the КП', async () => {
    await pickQuote();
    await addItem();
    fireEvent.click(screen.getByRole('button', { name: /Прибрати MOD-025 · Куртка із завдання/ }));
    expect(screen.queryByRole('group', { name: 'MOD-025 · Куртка' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Попередній перегляд' })).toHaveProperty(
      'disabled',
      true,
    );
    const again = await addItem();
    expect((again.getByLabelText(/Кількість, шт\./) as HTMLInputElement).value).toBe('');
  });

  it('counts the fabric of every colour and layer against the stock: need 60, free 30, order 30', async () => {
    await pickQuote();
    const card = await addItem();
    await fill(card, '40');
    const table = await screen.findByRole(
      'table',
      { name: 'Тканина на завдання' },
      { timeout: 3000 },
    );
    await waitFor(() => expect(within(table).getAllByText('30 м').length).toBeGreaterThan(0), {
      timeout: 3000,
    });
    const rows = within(table).getAllByRole('row');
    const top = within(rows.find((row) => within(row).queryByText('Оксфорд'))!);
    expect(top.getByText('60 м')).toBeTruthy();
    expect(top.getByText('80 м')).toBeTruthy();
    expect(top.getByText('50 м')).toBeTruthy();
    expect(within(table).getAllByText('Підкладка').length).toBeGreaterThan(0);
  });

  const fillAndAttach = async () => {
    await pickQuote();
    const card = await addItem();
    await fill(card);
    fireEvent.change(card.getByLabelText('Додати файли розмірів'), {
      target: { files: [new File(['x'], 'sizes.png')] },
    });
    fireEvent.change(card.getByLabelText('Додати файли позиції (будь-який формат)'), {
      target: { files: [new File(['z'], 'mockup.psd')] },
    });
    fireEvent.change(screen.getByLabelText('Додати інші документи завдання'), {
      target: { files: [new File(['y'], 'tz.pdf')] },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Попередній перегляд' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Відправити в цех' }));
  };

  it('uploads the files of the item and of the task after the order is created', async () => {
    api.upload.mockResolvedValue({});
    await fillAndAttach();
    expect(await screen.findByText('Картка завдання')).toBeTruthy();
    expect(api.upload.mock.calls.map(([x]) => [x.id, x.itemId, x.kind, x.file.name])).toEqual([
      [99, 501, 'Sizes', 'sizes.png'],
      [99, 501, 'Extra', 'mockup.psd'],
      [99, null, 'Extra', 'tz.pdf'],
    ]);
  });

  it('keeps the created order when a file fails and retries only the failed ones', async () => {
    api.upload.mockResolvedValueOnce({}).mockRejectedValueOnce(new Error('boom'));
    await fillAndAttach();
    expect(await screen.findByText(/Завдання №30 створено, але не всі файли/)).toBeTruthy();
    expect(screen.queryByText('Картка завдання')).toBeNull();
    api.upload.mockResolvedValue({});
    fireEvent.click(screen.getByRole('button', { name: 'Повторити невдалі' }));
    expect(await screen.findByText('Картка завдання')).toBeTruthy();
    await waitFor(() => expect(api.upload).toHaveBeenCalledTimes(4));
    expect(api.create).toHaveBeenCalledTimes(1);
  });

  it('opens with the КП picked when it comes from «Передати в цех» in the КП editor', async () => {
    await pickQuote();
    expect(screen.getByRole('button', { name: 'Інше КП' })).toBeTruthy();
  });

  it('sends the head of the workshop back to the list', () => {
    renderPage(false);
    expect(screen.getByText('Список завдань')).toBeTruthy();
  });
});
