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

afterEach(() => {
  cleanup();
  api.create.mockReset();
  api.upload.mockReset();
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
  it('passes a КП під запит to the workshop with what the workshop needs', async () => {
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: /КП-7 · School 5/ }));
    fireEvent.click(await screen.findByRole('button', { name: 'Передати в цех' }));
    expect(await screen.findByText('Кількість — ціле число від 1.')).toBeTruthy();
    expect(api.create).not.toHaveBeenCalled();

    const card = within(screen.getByRole('group', { name: 'MOD-025 · Куртка' }));
    fireEvent.change(card.getByLabelText(/Кількість, шт\./), { target: { value: '10' } });
    fireEvent.change(card.getByLabelText(/Готово до/), { target: { value: '2026-11-20' } });
    fireEvent.change(card.getByLabelText(/Основний колір/), { target: { value: 'чор' } });
    fireEvent.click(await screen.findByRole('option', { name: 'Чорний' }));
    fireEvent.click(screen.getByRole('button', { name: 'Передати в цех' }));

    expect(await screen.findByText('Картка завдання')).toBeTruthy();
    expect(api.create).toHaveBeenCalledTimes(1);
    expect(api.create.mock.calls[0][0]).toMatchObject({
      quoteId: 7,
      requestId: expect.any(String),
      items: [
        { quoteItemId: 11, quoteOptionId: 21, details: { quantity: 10, mainColor: 'Чорний' } },
      ],
    });
  });

  it('starts with the due date 28 days ahead, a counter and no «Ціна для звіту»', async () => {
    renderPage(true, '/production/orders/new?quote=7');
    const card = within(await screen.findByRole('group', { name: 'MOD-025 · Куртка' }));
    expect((card.getByLabelText(/Готово до/) as HTMLInputElement).value).toBe(
      defaultDueDate(todayIso()),
    );
    expect(screen.queryByLabelText(/Ціна для звіту/)).toBeNull();
    expect(screen.getByText('Заповнено 0 з 1')).toBeTruthy();
    fireEvent.change(card.getByLabelText(/Кількість, шт\./), { target: { value: '4' } });
    fireEvent.change(card.getByLabelText(/Основний колір/), { target: { value: 'чор' } });
    fireEvent.click(await screen.findByRole('option', { name: 'Чорний' }));
    expect(screen.getByText('Заповнено 1 з 1')).toBeTruthy();
  });

  it('applies «Для всіх позицій» to every item except what was edited by hand', async () => {
    const second = {
      ...api.draft.items[0],
      quoteItemId: 12,
      name: 'Жилет',
      modelCode: null,
    } as unknown as (typeof api.draft.items)[number];
    api.draft.items.push(second);
    try {
      renderPage(true, '/production/orders/new?quote=7');
      const first = within(await screen.findByRole('group', { name: 'MOD-025 · Куртка' }));
      const other = within(screen.getByRole('group', { name: 'Жилет' }));
      fireEvent.change(first.getByLabelText(/Готово до/), { target: { value: '2026-12-31' } });
      const bulk = within(screen.getByRole('group', { name: 'Для всіх позицій' }));
      fireEvent.change(bulk.getByLabelText('Готово до'), { target: { value: '2027-02-01' } });
      fireEvent.click(bulk.getByRole('button', { name: 'Застосувати до всіх' }));
      expect((first.getByLabelText(/Готово до/) as HTMLInputElement).value).toBe('2026-12-31');
      expect((other.getByLabelText(/Готово до/) as HTMLInputElement).value).toBe('2027-02-01');
    } finally {
      api.draft.items.pop();
    }
  });

  const fillAndAttach = async () => {
    renderPage(true, '/production/orders/new?quote=7');
    const card = within(await screen.findByRole('group', { name: 'MOD-025 · Куртка' }));
    fireEvent.change(card.getByLabelText(/Кількість, шт\./), { target: { value: '10' } });
    fireEvent.change(card.getByLabelText(/Основний колір/), { target: { value: 'чор' } });
    fireEvent.click(await screen.findByRole('option', { name: 'Чорний' }));
    const sizes = new File(['x'], 'sizes.png');
    const doc = new File(['y'], 'tz.pdf');
    fireEvent.change(card.getByLabelText('Додати файли розмірів'), { target: { files: [sizes] } });
    fireEvent.change(screen.getByLabelText('Додати інші документи'), { target: { files: [doc] } });
    fireEvent.click(screen.getByRole('button', { name: 'Передати в цех' }));
  };

  it('uploads the picked files after the order is created', async () => {
    api.upload.mockResolvedValue({});
    await fillAndAttach();
    expect(await screen.findByText('Картка завдання')).toBeTruthy();
    expect(api.upload.mock.calls.map(([x]) => [x.id, x.itemId, x.kind, x.file.name])).toEqual([
      [99, 501, 'Sizes', 'sizes.png'],
      [99, null, 'Extra', 'tz.pdf'],
    ]);
  });

  it('keeps the created order when a file fails and retries only that file', async () => {
    api.upload.mockResolvedValueOnce({}).mockRejectedValueOnce(new Error('boom'));
    await fillAndAttach();
    expect(await screen.findByText(/Завдання №30 створено, але не всі файли/)).toBeTruthy();
    expect(screen.queryByText('Картка завдання')).toBeNull();
    api.upload.mockResolvedValue({});
    fireEvent.click(screen.getByRole('button', { name: 'Повторити невдалі' }));
    expect(await screen.findByText('Картка завдання')).toBeTruthy();
    await waitFor(() => expect(api.upload).toHaveBeenCalledTimes(3));
    expect(api.create).toHaveBeenCalledTimes(1);
  });

  it('opens with the КП picked when it comes from «Передати в цех» in the КП editor', async () => {
    renderPage(true, '/production/orders/new?quote=7');
    expect(await screen.findByRole('button', { name: 'Передати в цех' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Інше КП' })).toBeTruthy();
  });

  it('sends the head of the workshop back to the list', () => {
    renderPage(false);
    expect(screen.getByText('Список завдань')).toBeTruthy();
  });
});
