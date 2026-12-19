import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import QuoteEditorPage from './quote-editor-page';

import type { QuoteSupplierCard } from './quote-supplier-card';
import type { Quote, QuoteDraft } from '@admin/quotes/model';

const price = (amount: number) => ({ amount, source: amount, isManual: false, shown: true });

const quote: Quote = {
  id: 4,
  number: '1-11-2026',
  kind: 'Request',
  status: 'Draft',
  internalName: 'Агро база',
  customerPublicId: null,
  recipientName: null,
  companyName: null,
  clientComment: null,
  managerNote: null,
  author: { userId: 2, name: 'Олена' },
  responsible: { userId: 2, name: 'Олена' },
  createdAt: '2026-11-04T10:00:00Z',
  updatedAt: '2026-11-04T10:00:00Z',
  lastSentAt: null,
  version: 3,
  introduction: null,
  items: [
    {
      id: 10,
      kind: 'Ppe',
      productId: 7,
      code: 'Z-1',
      name: 'Рукавиці',
      subtitle: 'ЗІЗ · готовий товар',
      description: null,
      siteUrl: null,
      photoUrl: null,
      season: null,
      supplierUrl: null,
      supplierName: null,
      options: [
        {
          id: 20,
          articleId: null,
          fabricId: null,
          title: 'Ціна',
          details: null,
          isRecommended: false,
          prices: { retail: price(100), wholesale: price(90), large: price(80) },
          manualReason: null,
          manualByName: null,
          manualAt: null,
          pricesTakenAt: null,
          fabricMeters: null,
          fabrics: [],
          fullCost: null,
        },
      ],
      lines: [],
      decoration: null,
      included: null,
    },
  ],
};

const api = vi.hoisted(() => ({
  save: vi.fn(),
  refetch: vi.fn(),
  fetchPdf: vi.fn(),
  savePdf: vi.fn(),
  send: vi.fn(),
  connect: vi.fn(),
  remove: vi.fn(),
  copy: vi.fn(),
  addEmbroidery: vi.fn(),
  draft: { current: null as unknown },
  quote: { current: null as unknown },
  mutation: (fn: (arg: unknown) => unknown) => () => [
    (arg: unknown) => ({ unwrap: () => fn(arg) }),
    { isLoading: false },
  ],
}));

vi.mock('@admin/quotes/data-access', () => ({
  useGetQuoteQuery: () => ({
    data: api.quote.current ?? quote,
    isLoading: false,
    isError: false,
    refetch: api.refetch,
  }),
  useGetQuoteFabricFactsQuery: () => ({
    data: [
      {
        fabricId: 31,
        name: 'Грета',
        composition: '53% бавовна, 47% поліестер',
        density: '220 г/м²',
        pricePerMeter: 133,
        supplierId: 5,
        supplierName: 'Спецтекстиль',
      },
    ],
  }),
  useCreateQuoteMutation: api.mutation(vi.fn()),
  useSaveQuoteMutation: api.mutation(api.save),
  useDeleteQuoteMutation: api.mutation(api.remove),
  fetchQuotePdf: api.fetchPdf,
  saveQuotePdf: api.savePdf,
  useGetQuoteSendDraftQuery: () => ({ data: api.draft.current, isLoading: false, isError: false }),
  useSendQuoteMutation: api.mutation(api.send),
  useConnectMailboxMutation: api.mutation(api.connect),
  useDisconnectMailboxMutation: api.mutation(vi.fn()),
  useCalculateQuoteCustomSewingMutation: api.mutation(vi.fn()),
  useCopyQuoteMutation: api.mutation(api.copy),
  useAddQuoteEmbroideryMutation: () => [
    (arg: unknown) => Promise.resolve({ data: api.addEmbroidery(arg) }),
    { isLoading: false, isError: false },
  ],
  useGetQuoteHistoryQuery: () => ({
    data: [
      {
        id: 2,
        kind: 'ResponsibleChanged',
        at: '2026-11-04T12:00:00Z',
        actor: { userId: 1, name: 'Директор' },
        details: 'Петро → Олена',
      },
      {
        id: 1,
        kind: 'Created',
        at: '2026-11-04T10:00:00Z',
        actor: { userId: 2, name: 'Олена' },
        details: null,
      },
    ],
    isLoading: false,
    isError: false,
  }),
}));

const sendDraft = {
  fromEmail: 'olena@brevi.test',
  fromName: 'Олена',
  gmailConfigured: true,
  fileName: 'КП 1-11-2026.pdf',
  letters: [{ name: 'Стандартний лист', subject: 'КП № 1-11-2026', body: 'Добрий день' }],
  to: null,
};
vi.mock('@admin/references/data-access', () => ({
  useListFabricsQuery: () => ({ data: [], isLoading: false, isError: false }),
  useListGarmentAccessoriesQuery: () => ({ data: [], isLoading: false, isError: false }),
  useListGarmentPartOperationsQuery: () => ({ data: [], isLoading: false, isError: false }),
}));
vi.mock('@admin/embroidery/data-access', () => ({
  useGetEmbroideryCalculationsQuery: () => ({
    data: {
      items: [
        {
          id: 42,
          number: 'ВШ-0042',
          name: 'Логотип',
          customerPublicId: null,
          customerName: 'ТОВ «Агро»',
          mode: 'Garment',
          quantity: 50,
          stitchesPerUnit: 8000,
          hoopLabel: '18 см',
          incomplete: false,
          price: { name: 'Категорія 1', unit: 80, total: 4000, repeatUnit: 70 },
          createdAt: '2026-11-04T10:00:00Z',
          createdByName: 'Олена',
          mockup: null,
        },
      ],
      page: 1,
      pageSize: 25,
      total: 1,
    },
    isFetching: false,
    isError: false,
  }),
}));
vi.mock('@admin/counterparties/data-access', () => ({
  useListCustomersQuery: () => ({ data: undefined }),
  useListSuppliersQuery: () => ({ data: [{ id: 5, name: 'Спецтекстиль' }] }),
}));

function ListPage() {
  const state = useLocation().state as { notice?: string } | null;
  return <p>{`Список КП:${state?.notice ? ` ${state.notice}` : ''}`}</p>;
}

function renderEditor(supplierCard?: QuoteSupplierCard, canDelete = false) {
  return render(
    <MemoryRouter initialEntries={['/crm/quotes/4']}>
      <Routes>
        <Route path="/crm/quotes" element={<ListPage />} />
        <Route
          path="/crm/quotes/:quoteId"
          element={
            <QuoteEditorPage
              actor={{ userId: 2, canSeeAll: false, canDelete }}
              supplierCard={supplierCard}
            />
          }
        />
      </Routes>
    </MemoryRouter>,
  );
}

const typeRetail = (value: string) =>
  fireEvent.change(screen.getByLabelText('Ціна: Рукавиці, Ціна, до 9 шт.'), {
    target: { value },
  });

const pdfBlob = new Blob(['%PDF-'], { type: 'application/pdf' });

/** «Надіслати КП» opens the preview first; the letter panel opens from its own «Надіслати КП». */
async function sendFromPreview() {
  const preview = await screen.findByRole('dialog', { name: /Перегляд КП/ });
  await within(preview).findByTitle(/PDF КП/);
  fireEvent.click(within(preview).getByRole('button', { name: 'Надіслати КП' }));
}

beforeEach(() => {
  api.save.mockReset();
  api.refetch.mockReset();
  api.fetchPdf.mockReset();
  api.fetchPdf.mockResolvedValue(pdfBlob);
  api.savePdf.mockReset();
  URL.createObjectURL = vi.fn(() => 'blob:quote-pdf');
  URL.revokeObjectURL = vi.fn();
  api.send.mockReset();
  api.connect.mockReset();
  api.remove.mockReset();
  api.copy.mockReset();
  api.draft.current = sendDraft;
  api.quote.current = null;
});
afterEach(cleanup);

describe('КП editor', () => {
  it('shows «Історія змін» in the side panel', async () => {
    renderEditor();
    fireEvent.click(await screen.findByRole('button', { name: 'Історія' }));
    const panel = await screen.findByRole('dialog', { name: 'Історія змін' });
    expect(panel).toHaveTextContent('Передано іншому менеджеру');
    expect(panel).toHaveTextContent('Петро → Олена');
    expect(panel).toHaveTextContent('Створено');
  });

  it('«Зберегти» keeps the КП open, «Зберегти і закрити» closes it, «Скасувати» closes without saving', async () => {
    api.save.mockResolvedValue({ ...quote, version: 4 });
    renderEditor();
    fireEvent.change(await screen.findByLabelText('Коментар для клієнта'), {
      target: { value: 'Інше' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Зберегти' }));
    expect(await screen.findByText('КП збережено.')).toBeVisible();
    expect(screen.queryByText(/Список КП/)).not.toBeInTheDocument();
    expect(api.save).toHaveBeenCalledTimes(1);

    fireEvent.change(screen.getByLabelText('Коментар для клієнта'), {
      target: { value: 'Ще інше' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Зберегти і закрити' }));
    expect(await screen.findByText('Список КП: КП збережено')).toBeVisible();
    expect(api.save).toHaveBeenCalledTimes(2);
    cleanup();

    renderEditor();
    fireEvent.change(await screen.findByLabelText('Коментар для клієнта'), {
      target: { value: 'Інше' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Скасувати' }));
    expect(await screen.findByText('Список КП:')).toBeVisible();
    expect(api.save).toHaveBeenCalledTimes(2);
  });

  it('offers «Видалити КП» in «Ще» only to who may delete, and shows why the server refused', async () => {
    renderEditor();
    fireEvent.click(await screen.findByRole('button', { name: 'Ще' }));
    expect(screen.queryByRole('menuitem', { name: /Видалити КП/ })).not.toBeInTheDocument();
    cleanup();

    api.remove.mockRejectedValue({
      status: 409,
      message: 'КП не можна видалити: за ним є виробниче завдання.',
    });
    renderEditor(undefined, true);
    fireEvent.click(await screen.findByRole('button', { name: 'Ще' }));
    fireEvent.click(screen.getByRole('menuitem', { name: /Видалити КП/ }));
    const dialog = screen.getByRole('dialog', { name: 'Видалити КП 1-11-2026?' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Видалити' }));
    expect(
      await within(dialog).findByText('КП не можна видалити: за ним є виробниче завдання.'),
    ).toBeVisible();
    expect(api.remove).toHaveBeenCalledWith({ id: 4, version: 3 });
  });

  it('copies the КП and opens the copy', async () => {
    api.copy.mockResolvedValue({ ...quote, id: 9, number: '2-11-2026' });
    renderEditor();
    fireEvent.click(await screen.findByRole('button', { name: 'Ще' }));
    fireEvent.click(screen.getByRole('menuitem', { name: /Копіювати/ }));

    expect(await screen.findByText('Створено КП 2-11-2026 — копію КП 1-11-2026.')).toBeVisible();
    expect(api.copy).toHaveBeenCalledWith({ id: 4, requestId: expect.any(String) });
  });

  it('shows the client as the title, with the number and the status', async () => {
    renderEditor();
    expect(await screen.findByRole('heading', { level: 1, name: 'Агро база' })).toBeVisible();
    expect(screen.getByText('КП 1-11-2026')).toBeVisible();
    expect(screen.getByText('Чернетка')).toBeVisible();
  });

  it('adds a one-off PPE from the «Додати позицію» tiles and names the problem', async () => {
    renderEditor();
    fireEvent.click(await screen.findByRole('button', { name: 'Разовий товар ЗІЗ' }));
    expect(await screen.findByLabelText('Позиція 2: Разова позиція')).toBeVisible();
    const problems = screen.getByLabelText('Перед надсиланням');
    expect(problems).toHaveTextContent('02 Без назви: Вкажіть назву разової позиції.');
  });

  it('lets a one-off PPE take a supplier name typed by hand', async () => {
    renderEditor();
    fireEvent.click(await screen.findByRole('button', { name: 'Разовий товар ЗІЗ' }));
    const field = await screen.findByRole('combobox', { name: 'Постачальник' });
    fireEvent.change(field, { target: { value: 'Новий постачальник' } });
    expect(field).toHaveValue('Новий постачальник');
  });

  it('adds a «Вишивка або нанесення» row with only a piece price and saves it', async () => {
    api.save.mockResolvedValue(quote);
    renderEditor();
    fireEvent.click(await screen.findByRole('button', { name: 'Вишивка або нанесення' }));
    const row = await screen.findByLabelText('Позиція 2: Вишивка');
    fireEvent.click(within(row).getByRole('button', { name: 'Нанесення' }));
    fireEvent.change(within(row).getByLabelText(/Ціна за 1 шт/), { target: { value: '45,5' } });
    const named = screen.getByLabelText('Позиція 2: Нанесення');
    expect(within(named).queryByLabelText(/Кількість/)).toBeNull();
    expect(named).toHaveTextContent('Клієнт побачить: 45,50 грн/шт.');
    expect(named).not.toHaveTextContent('Сума');

    fireEvent.click(screen.getByRole('button', { name: 'Зберегти' }));
    await waitFor(() => expect(api.save).toHaveBeenCalledTimes(1));
    const sent = api.save.mock.calls[0][0] as { draft: QuoteDraft };
    expect(sent.draft.items[1]).toMatchObject({
      kind: 'Decoration',
      name: 'Нанесення',
      decoration: { kind: 'Print', unitPrice: '45,5' },
    });
  });

  it('includes embroidery in a product price and tells what the client sees', async () => {
    renderEditor();
    const item = await screen.findByLabelText('Позиція 1: Рукавиці');
    fireEvent.click(within(item).getByRole('checkbox', { name: 'Вишивка' }));
    fireEvent.change(within(item).getByLabelText('Вартість на 1 виріб'), {
      target: { value: '30' },
    });
    expect(item).toHaveTextContent(
      'Клієнт побачить під назвою виділений рядок «У ціну виробу включено вишивку: 30 грн/шт.» і ціни більші на 30,00 грн за виріб.',
    );
  });

  it('opens the «Виріб з нуля» panel from the «Новий виріб» tile', async () => {
    renderEditor();
    fireEvent.click(await screen.findByRole('button', { name: 'Новий виріб' }));
    expect(await screen.findByRole('dialog', { name: 'Виріб з нуля' })).toBeVisible();
  });

  it('«Варіант тканини» of a «Новий виріб» opens its composition with a new variant and shows each cost', async () => {
    api.quote.current = {
      ...quote,
      items: [
        {
          ...quote.items[0],
          id: 11,
          kind: 'CustomSewing',
          productId: null,
          code: null,
          name: 'Куртка',
          subtitle: 'Швейна продукція · виріб з нуля',
          options: [
            {
              ...quote.items[0].options[0],
              id: 21,
              fabricId: 31,
              title: 'Грета',
              fabricMeters: 1.5,
              fabrics: [{ fabricId: 31, name: 'Грета', meters: 1.5 }],
              fullCost: 512.4,
            },
          ],
          lines: [
            {
              id: 1,
              kind: 'Operation',
              referenceId: 5,
              name: 'Пошив',
              unit: 'хв',
              quantity: 1,
              manualMinutes: null,
              costCode: null,
            },
          ],
        },
      ],
    };
    renderEditor();

    expect(await screen.findByText('Собівартість 512,40 грн')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Варіант тканини' }));
    const panel = await screen.findByRole('dialog', { name: 'Склад виробу з нуля' });
    expect(within(panel).getByRole('region', { name: 'Варіант 2' })).toBeVisible();
    expect(within(panel).getByLabelText('Тканина: Грета, Варіант 2')).toHaveValue('Грета');
  });

  it('adds a saved embroidery calculation with its one price from the «Розрахунок вишивки» tile', async () => {
    api.addEmbroidery.mockReturnValue({ ...quote, version: 4 });
    renderEditor();
    fireEvent.click(await screen.findByRole('button', { name: 'Розрахунок вишивки' }));
    const panel = await screen.findByRole('dialog', { name: 'Додати вишивку' });
    fireEvent.mouseDown(within(panel).getByLabelText(/Розрахунок вишивки/));
    expect(await screen.findByText('ТОВ «Агро» · Категорія 1 — 80,00 грн за 1 шт')).toBeVisible();
    expect(screen.queryByText(/стібків|пʼяльця/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByText('ВШ-0042 · Логотип'));
    expect(within(panel).queryByRole('radio')).not.toBeInTheDocument();
    expect(within(panel).getByText('Категорія 1 — 80,00 грн за 1 шт')).toBeVisible();
    expect(within(panel).getByText('Зроблено для клієнта')).toBeVisible();
    expect(within(panel).getByText('ТОВ «Агро»')).toBeVisible();
    fireEvent.click(within(panel).getByRole('button', { name: 'Додати' }));

    await waitFor(() =>
      expect(api.addEmbroidery).toHaveBeenCalledWith({
        id: 4,
        calculationId: 42,
      }),
    );
    expect(api.save).not.toHaveBeenCalled();
  });

  it('asks a reason for a manual PPE price before saving', async () => {
    api.save.mockResolvedValue(quote);
    renderEditor();
    expect(await screen.findByText('КП 1-11-2026')).toBeVisible();

    typeRetail('95');
    fireEvent.click(screen.getByRole('button', { name: 'Зберегти' }));
    const problems = await screen.findByRole('dialog', { name: 'КП не збережено' });
    expect(problems).toHaveTextContent('Позиція 01 «Рукавиці»');
    expect(problems).toHaveTextContent('Вкажіть причину ручної ціни.');
    fireEvent.click(within(problems).getByRole('button', { name: 'Зрозуміло' }));
    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'КП не збережено' })).toBeNull(),
    );
    expect(screen.getAllByText('Вкажіть причину ручної ціни.')[0]).toBeVisible();
    expect(api.save).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/Причина ручної ціни/), {
      target: { value: 'Знижка' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Зберегти' }));
    await waitFor(() => expect(api.save).toHaveBeenCalledTimes(1));
    const sent = api.save.mock.calls[0][0] as { id: number; draft: QuoteDraft };
    expect(sent.id).toBe(4);
    expect(sent.draft.items[0].options[0].prices.retail.manual).toBe('95');
  });

  it('hides a price from the client', async () => {
    api.save.mockResolvedValue(quote);
    renderEditor();
    fireEvent.click(
      await screen.findByRole('switch', { name: 'Показувати в КП: Рукавиці, Ціна, до 9 шт.' }),
    );
    expect(screen.getByText('Сховано')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Зберегти' }));
    await waitFor(() => expect(api.save).toHaveBeenCalledTimes(1));
    const sent = api.save.mock.calls[0][0] as { draft: QuoteDraft };
    expect(sent.draft.items[0].options[0].prices.retail.shown).toBe(false);
  });

  it('shows one fabric line and removes the whole item with its last fabric after a confirmation', async () => {
    const sewing = {
      ...quote.items[0],
      id: 11,
      kind: 'Sewing' as const,
      productId: 8,
      name: 'Костюм «Агат»',
      options: [
        {
          ...quote.items[0].options[0],
          id: 21,
          articleId: 40,
          fabricId: 31,
          title: 'Тканина «Грета»',
          details: 'Короткий опис для клієнта',
        },
      ],
    };
    api.quote.current = { ...quote, items: [sewing] };
    api.save.mockResolvedValue(quote);
    const openSupplier = vi.fn();
    renderEditor({ open: openSupplier, element: null });

    expect(
      await screen.findByText(
        /Склад: 53% бавовна, 47% поліестер · Щільність: 220 г\/м² · 133 грн\/м/,
      ),
    ).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Постачальник: Спецтекстиль' }));
    expect(openSupplier).toHaveBeenCalledWith({
      id: 5,
      name: 'Спецтекстиль',
      fabrics: [{ fabricId: 31, name: 'Грета', pricePerMeter: '133 грн/м' }],
    });
    expect(screen.queryByText('Короткий опис для клієнта')).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'Прибрати тканину: Костюм «Агат», Тканина «Грета»' }),
    );
    expect(screen.getByRole('heading', { name: 'Прибрати позицію?' })).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Прибрати позицію' }));
    await waitFor(() =>
      expect(screen.queryByRole('heading', { name: /Костюм «Агат»/ })).not.toBeInTheDocument(),
    );
  });

  it('hides one quantity tier in the whole КП with the «Підсумок» switch', async () => {
    api.save.mockResolvedValue(quote);
    renderEditor();
    const summary = await screen.findByLabelText('Підсумок');
    expect(summary).toHaveTextContent('Цін у КП3');
    fireEvent.click(screen.getByRole('switch', { name: 'Показувати ціни від 41 шт.' }));
    expect(summary).toHaveTextContent('Цін у КП2');
    expect(screen.getByText('від 41 шт. · не в КП')).toBeVisible();

    fireEvent.click(screen.getByRole('button', { name: 'Зберегти' }));
    await waitFor(() => expect(api.save).toHaveBeenCalledTimes(1));
    const sent = api.save.mock.calls[0][0] as { draft: QuoteDraft };
    expect(sent.draft.items[0].options[0].prices.large.shown).toBe(false);
  });

  it('offers to reload when the КП was saved in another window', async () => {
    api.save.mockRejectedValue({
      status: 409,
      message: 'КП змінили в іншому вікні. Оновіть сторінку.',
    });
    api.refetch.mockResolvedValue({ data: quote });
    renderEditor();
    fireEvent.change(await screen.findByLabelText('Отримувач'), {
      target: { value: 'Петро' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Зберегти' }));
    expect(await screen.findByText('КП змінили в іншому вікні. Оновіть сторінку.')).toBeVisible();

    fireEvent.click(screen.getByRole('button', { name: 'Оновити' }));
    await waitFor(() => expect(api.refetch).toHaveBeenCalled());
    await waitFor(() => expect(screen.getByLabelText('Отримувач')).toHaveValue(''));
  });

  it('«Переглянути PDF» shows the PDF of the saved КП and downloads it from the preview', async () => {
    renderEditor();
    fireEvent.click(await screen.findByRole('button', { name: 'Переглянути PDF' }));
    const preview = await screen.findByRole('dialog', { name: 'Перегляд КП № 1-11-2026' });
    expect(await within(preview).findByTitle('PDF КП № 1-11-2026')).toHaveAttribute(
      'src',
      'blob:quote-pdf',
    );
    expect(api.fetchPdf).toHaveBeenCalledWith(4);
    expect(api.save).not.toHaveBeenCalled();

    fireEvent.click(within(preview).getByRole('button', { name: 'Завантажити' }));
    expect(api.savePdf).toHaveBeenCalledWith(pdfBlob, '1-11-2026');
    fireEvent.click(within(preview).getByRole('button', { name: 'Повернутися до редагування' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:quote-pdf');
  });

  it('«Переглянути PDF» with unsaved changes asks to save, then builds the PDF and keeps the КП open', async () => {
    const saved = { ...quote, version: 4 };
    api.save.mockResolvedValue(saved);
    renderEditor();
    expect(await screen.findByText('КП 1-11-2026')).toBeVisible();
    fireEvent.change(screen.getByLabelText('Коментар для клієнта'), {
      target: { value: 'Доставка за наш рахунок' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Переглянути PDF' }));
    const ask = screen.getByRole('dialog', { name: 'Щоб продовжити, збережіть КП' });
    expect(api.save).not.toHaveBeenCalled();
    fireEvent.click(within(ask).getByRole('button', { name: 'Зберегти' }));
    await waitFor(() => expect(api.fetchPdf).toHaveBeenCalledWith(4));
    expect(api.save).toHaveBeenCalledTimes(1);
    expect(await screen.findByRole('dialog', { name: 'Перегляд КП № 1-11-2026' })).toBeVisible();
    expect(screen.queryByText(/Список КП/)).not.toBeInTheDocument();
    expect(api.save.mock.invocationCallOrder[0]).toBeLessThan(
      api.fetchPdf.mock.invocationCallOrder[0] ?? 0,
    );
  });

  it('does not build the PDF when saving fails', async () => {
    api.save.mockRejectedValue({
      status: 409,
      message: 'КП змінили в іншому вікні. Оновіть сторінку.',
    });
    renderEditor();
    expect(await screen.findByText('КП 1-11-2026')).toBeVisible();
    fireEvent.change(screen.getByLabelText('Коментар для клієнта'), { target: { value: 'Інше' } });

    fireEvent.click(screen.getByRole('button', { name: 'Переглянути PDF' }));
    fireEvent.click(
      within(screen.getByRole('dialog', { name: 'Щоб продовжити, збережіть КП' })).getByRole(
        'button',
        { name: 'Зберегти' },
      ),
    );
    expect(await screen.findByText('КП змінили в іншому вікні. Оновіть сторінку.')).toBeVisible();
    expect(api.fetchPdf).not.toHaveBeenCalled();
  });

  it('«Надіслати КП» asks to save first, sends the letter and marks the КП sent', async () => {
    const saved = { ...quote, version: 4 };
    api.save.mockResolvedValue(saved);
    api.send.mockResolvedValue({
      ...saved,
      version: 5,
      status: 'Sent',
      lastSentAt: '2026-11-04T12:00:00Z',
    });
    renderEditor();
    expect(await screen.findByText('КП 1-11-2026')).toBeVisible();
    fireEvent.change(screen.getByLabelText('Коментар для клієнта'), { target: { value: 'Інше' } });

    fireEvent.click(screen.getByRole('button', { name: 'Надіслати КП' }));
    fireEvent.click(
      within(screen.getByRole('dialog', { name: 'Щоб продовжити, збережіть КП' })).getByRole(
        'button',
        { name: 'Зберегти' },
      ),
    );
    await sendFromPreview();
    const to = await screen.findByLabelText(/Кому/);
    expect(api.save).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText(/Тема/)).toHaveValue('КП № 1-11-2026');
    fireEvent.change(to, { target: { value: 'client@agro.ua' } });
    fireEvent.click(screen.getByRole('button', { name: 'Надіслати' }));

    expect(await screen.findByText('КП 1-11-2026 надіслано.')).toBeVisible();
    expect(api.send).toHaveBeenCalledWith({
      id: 4,
      version: 4,
      form: { to: 'client@agro.ua', subject: 'КП № 1-11-2026', body: 'Добрий день' },
      requestId: expect.any(String),
    });
  });

  it('shows why Gmail refused and keeps the panel open', async () => {
    api.send.mockRejectedValue({
      status: 409,
      message: 'Google не прийняв лист: перевірте адресу.',
    });
    renderEditor();
    fireEvent.click(await screen.findByRole('button', { name: 'Надіслати КП' }));
    await sendFromPreview();
    fireEvent.change(await screen.findByLabelText(/Кому/), { target: { value: 'client@agro.ua' } });
    fireEvent.click(screen.getByRole('button', { name: 'Надіслати' }));

    expect(await screen.findByText('Google не прийняв лист: перевірте адресу.')).toBeVisible();
    expect(screen.queryByText('КП 1-11-2026 надіслано.')).toBeNull();
    expect(api.save).not.toHaveBeenCalled();
  });

  it('does not send without a recipient', async () => {
    renderEditor();
    fireEvent.click(await screen.findByRole('button', { name: 'Надіслати КП' }));
    await sendFromPreview();
    await screen.findByLabelText(/Кому/);
    fireEvent.click(screen.getByRole('button', { name: 'Надіслати' }));

    expect(await screen.findByText('Вкажіть email отримувача.')).toBeVisible();
    expect(api.send).not.toHaveBeenCalled();
  });

  it('offers to connect the own Gmail when it is not connected yet', async () => {
    api.draft.current = { ...sendDraft, fromEmail: null };
    api.connect.mockRejectedValue({ message: 'Підключати Gmail інших може лише директор.' });
    renderEditor();
    fireEvent.click(await screen.findByRole('button', { name: 'Надіслати КП' }));
    await sendFromPreview();

    expect(await screen.findByText(/Ваш Gmail ще не підключено/)).toBeVisible();
    expect(screen.getByRole('button', { name: 'Надіслати' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Підключити мій Gmail' }));
    await waitFor(() =>
      expect(api.connect).toHaveBeenCalledWith({ userId: 2, returnPath: '/crm/quotes/4' }),
    );
  });
});
