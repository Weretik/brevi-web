import { PageRightsProvider } from '@admin/shared/ui';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import EmbroideryPricePage from './embroidery-price-page';
import { embroideryCalculationDelayMs } from '../hooks/calculation/use-embroidery-calculation';

import type {
  EmbroideryCalculation,
  EmbroideryFormSetup,
  EmbroiderySavedSummary,
  EmbroiderySettings,
} from '@admin/embroidery/model';

const setup: EmbroideryFormSetup = {
  seesCost: false,
  hoops: [
    { id: '15', label: '15 см', blankWidthCm: 18, blankLengthCm: 18 },
    { id: '18', label: '18 см', blankWidthCm: 22, blankLengthCm: 22 },
  ],
  expenses: [
    { id: 'glue', name: 'Клей', basis: 'Hoop', mode: 'All', enabled: true, hasRate: true },
    {
      id: 'edge',
      name: 'Обробка краю',
      basis: 'Unit',
      mode: 'ChevronOnly',
      enabled: true,
      hasRate: false,
    },
  ],
  markupNames: ['Категорія 1', 'Категорія 2'],
  settingsUpdatedAt: null,
};

const calculation: EmbroideryCalculation = {
  error: null,
  missing: [],
  hoopings: 50,
  fullHoopings: 50,
  lastHoopUnits: 1,
  freeInLastHoop: 0,
  prices: [
    { name: 'Категорія 1', markupPercent: null, unit: 96.83, total: 4841.5, repeatUnit: 82.7 },
    { name: 'Категорія 2', markupPercent: null, unit: 112.12, total: 5606, repeatUnit: 95.75 },
  ],
  cost: null,
  stabilizer: null,
  fabric: null,
};

const settings: EmbroiderySettings = {
  version: 0,
  updatedByName: null,
  updatedAt: null,
  stitchRate: { value: 1, updatedOn: null },
  rates: { threadRate: 0.3, hoopingRate: 10, programHourRate: 300, taxPercent: 24 },
  markups: [
    { name: 'Категорія 1', percent: 90 },
    { name: 'Категорія 2', percent: 120 },
  ],
  stabilizer: { pricePerMetre: 20, widthCm: 90 },
  fabric: { pricePerMetre: 80, widthCm: 150 },
  fabricIncreasePercent: 40,
  hoops: [{ id: '15', label: '15 см', blankWidthCm: 18, blankLengthCm: 18, glueRate: null }],
  expenses: [{ id: 'glue', name: 'Клей', basis: 'Hoop', rate: 4, enabled: true, mode: 'All' }],
};

const formQuery = vi.hoisted(() => vi.fn());
const calculateQuery = vi.hoisted(() => vi.fn());
const save = vi.hoisted(() => vi.fn());
const saveCalculation = vi.hoisted(() => vi.fn());
const listQuery = vi.hoisted(() => vi.fn());
const getQuery = vi.hoisted(() => vi.fn());

const addToQuote = vi.hoisted(() => vi.fn());

vi.mock('@admin/quotes/data-access', () => ({
  useListQuotesQuery: () => ({
    data: {
      items: [
        { id: 31, number: 'КП-2026-11-0031', kind: 'Request', internalName: 'ТОВ «Агро»' },
        { id: 32, number: 'КП-2026-11-0032', kind: 'Introduction', internalName: 'Знайомство' },
      ],
    },
    isFetching: false,
  }),
  useAddQuoteEmbroideryMutation: () => [addToQuote, { isLoading: false }],
}));

vi.mock('@admin/counterparties/data-access', () => ({
  useListCustomersQuery: () => ({ data: undefined }),
}));

vi.mock('@admin/embroidery/data-access', () => ({
  useGetEmbroideryFormQuery: formQuery,
  useCalculateEmbroideryQuery: calculateQuery,
  useGetEmbroiderySettingsQuery: () => ({
    data: settings,
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  }),
  useSaveEmbroiderySettingsMutation: () => [save, { isLoading: false }],
  useSaveEmbroideryCalculationMutation: () => [saveCalculation, { isLoading: false }],
  useGetEmbroideryCalculationsQuery: listQuery,
  useGetEmbroideryCalculationQuery: getQuery,
  useDeleteEmbroideryCalculationMutation: () => [vi.fn(), { isLoading: false }],
  useSetEmbroideryMockupMutation: () => [vi.fn(), { isLoading: false }],
}));

const summary: EmbroiderySavedSummary = {
  id: 7,
  number: 'ВШ-0007',
  name: 'Поло',
  customerPublicId: null,
  customerName: 'ТОВ «Ромашка»',
  mode: 'Chevron',
  quantity: 120,
  stitchesPerUnit: 8000,
  hoopLabel: '18 см',
  incomplete: true,
  price: { name: 'Категорія 2', unit: 112.12, total: 5606, repeatUnit: 95.75 },
  createdAt: '2026-11-04T19:52:00Z',
  createdByName: 'Олена',
  mockup: null,
};

beforeEach(() => {
  vi.useFakeTimers();
  calculateQuery.mockImplementation((request: unknown) => ({
    data: request === Symbol.for('skip') || typeof request !== 'object' ? undefined : calculation,
    isFetching: false,
    isError: false,
    refetch: vi.fn(),
  }));
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  formQuery.mockReset();
  calculateQuery.mockReset();
  save.mockReset();
  saveCalculation.mockReset();
  listQuery.mockReset();
  getQuery.mockReset();
  addToQuote.mockReset();
});

/** `canDelete` is «Видаляти» on «Ціна вишивки»; the settings tab is its own page (ACC-002). */
function renderPage(isAdmin: boolean, url = '/crm/embroidery', canDelete = isAdmin) {
  formQuery.mockReturnValue({ data: { ...setup, seesCost: isAdmin }, isLoading: false });
  const router = createMemoryRouter(
    [
      {
        path: '/crm/embroidery',
        element: (
          <PageRightsProvider can={(action) => action !== 'delete' || canDelete}>
            <EmbroideryPricePage viewer={{ canEditSettings: isAdmin }} />
          </PageRightsProvider>
        ),
      },
    ],
    { initialEntries: [url] },
  );
  return render(<RouterProvider router={router} />);
}

const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe('«Ціна вишивки»', () => {
  it('lets a Manager calculate without the settings tab', () => {
    renderPage(false);
    expect(screen.queryByRole('tab', { name: 'Налаштування' })).not.toBeInTheDocument();
    expect(
      screen.getByText('Вкажіть кількість і стежки — ціна з’явиться тут.'),
    ).toBeInTheDocument();

    type('Кількість, шт', '50');
    type('Стежків на одиницю', '10000');
    act(() => {
      vi.advanceTimersByTime(embroideryCalculationDelayMs);
    });

    expect(calculateQuery).toHaveBeenLastCalledWith(
      expect.objectContaining({ quantity: 50, stitchesPerUnit: 10_000, hoopId: '15' }),
    );
    const prices = screen.getByRole('region', { name: 'Ціна' });
    expect(within(prices).getByText('96,83')).toBeInTheDocument();
    expect(within(prices).queryByText(/Опт/)).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Собівартість' })).not.toBeInTheDocument();
  });

  it('shows chevron fields and costs only for chevrons', () => {
    renderPage(false);
    expect(screen.queryByText('Обробка краю')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Шеврони' }));
    expect(screen.getByLabelText('Шевронів в одних п’яльцях')).toBeInTheDocument();
    expect(screen.getByText('Обробка краю')).toBeInTheDocument();
    expect(screen.getByText(/ставку не задано/)).toBeInTheDocument();
  });

  it('marks prices «Орієнтовна» while a ticked cost has no rate', () => {
    calculateQuery.mockReturnValue({
      data: { ...calculation, missing: ['Обробка краю'] },
      isFetching: false,
      isError: false,
      refetch: vi.fn(),
    });
    renderPage(false);
    type('Кількість, шт', '5');
    type('Стежків на одиницю', '100');
    act(() => {
      vi.advanceTimersByTime(embroideryCalculationDelayMs);
    });
    expect(screen.getByText('Орієнтовна ціна.')).toBeInTheDocument();
    expect(screen.getByText(/Попросіть директора/)).toBeInTheDocument();
  });

  it('lets Director and Admin save «Налаштування» and offers «Оновити» on a conflict', async () => {
    save.mockReturnValue({
      unwrap: () => Promise.reject({ status: 409, message: 'Хтось зберіг раніше.' }),
    });
    renderPage(true, '/crm/embroidery?tab=settings');
    expect(screen.getByRole('tab', { name: 'Налаштування', selected: true })).toBeInTheDocument();
    expect(screen.getByText(/Ставки перенесено зі старого сайту/)).toBeInTheDocument();

    type('Одне зап’ялювання', '12');
    expect(screen.getByText(/Змінено:/)).toHaveTextContent('Змінено: Ставки');

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Зберегти' }));
    });
    expect(save).toHaveBeenCalledWith(
      expect.objectContaining({
        version: 0,
        settings: expect.objectContaining({
          rates: expect.objectContaining({ hoopingRate: 12 }),
        }),
      }),
    );
    expect(screen.getByText('Хтось зберіг раніше.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Оновити' })).toBeInTheDocument();
  });

  it('does not save a page with problems', async () => {
    renderPage(true, '/crm/embroidery?tab=settings');
    type('Податкове навантаження', '-1');
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Зберегти' }));
    });
    expect(save).not.toHaveBeenCalled();
    expect(screen.getByText(/Виправте:/)).toBeInTheDocument();
  });

  it('saves the priced form with a name and one chosen category', async () => {
    saveCalculation.mockResolvedValue({ data: { summary } });
    renderPage(false);
    type('Кількість, шт', '50');
    type('Стежків на одиницю', '10000');
    act(() => {
      vi.advanceTimersByTime(embroideryCalculationDelayMs);
    });

    fireEvent.click(screen.getByRole('button', { name: 'Зберегти розрахунок' }));
    type('Назва', 'Поло');
    expect(screen.getByRole('radio', { name: /Категорія 1 — 96,83/ })).toBeChecked();
    fireEvent.click(screen.getByRole('radio', { name: /Категорія 2 — 112,12/ }));
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Зберегти' }));
    });

    expect(saveCalculation).toHaveBeenCalledWith({
      name: 'Поло',
      customerPublicId: null,
      calculation: expect.objectContaining({ quantity: 50, stitchesPerUnit: 10_000 }),
      category: 'Категорія 2',
    });
    expect(screen.getByRole('status')).toHaveTextContent('Розрахунок збережено як ВШ-0007.');
    // The same calculation is not saved twice; a change makes a new one.
    expect(screen.getByRole('button', { name: 'Зберегти' })).toBeDisabled();
    type('Назва', 'Поло 2');
    expect(screen.getByRole('button', { name: 'Зберегти' })).toBeEnabled();
  });

  it('lists saved calculations and repeats one in «Розрахунок»', () => {
    listQuery.mockReturnValue({
      data: { items: [summary], page: 1, pageSize: 25, total: 1 },
      isLoading: false,
      isFetching: false,
      isError: false,
    });
    getQuery.mockReturnValue({
      data: {
        summary,
        input: {
          mode: 'Chevron',
          quantity: 120,
          stitchesPerUnit: 8000,
          hoopId: '18',
          unitsPerHoop: 4,
          stabilizerLayers: 1,
          fabricLayers: 1,
          program: 'Ready',
          programMinutes: 0,
          machineMinutes: null,
          materialMode: 'UsedBlanks',
          expenseOverrides: {},
        },
        result: { ...calculation, missing: ['Клей'] },
        rates: null,
      },
      isLoading: false,
    });
    renderPage(false, '/crm/embroidery?tab=saved');

    const table = screen.getByRole('table', { name: 'Збережені розрахунки' });
    expect(within(table).getByText('ВШ-0007')).toBeInTheDocument();
    expect(within(table).getByText('Орієнтовна')).toBeInTheDocument();

    fireEvent.click(within(table).getByText('Поло'));
    expect(screen.getByText('Орієнтовна ціна.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Видалити розрахунок' })).not.toBeInTheDocument();
    expect(screen.queryByText('Ставки на момент збереження')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Повторити розрахунок' }));
    expect(screen.getByRole('tab', { name: 'Розрахунок', selected: true })).toBeInTheDocument();
    expect(screen.getByLabelText('Шевронів, шт')).toHaveValue('120');
    expect(screen.getByLabelText('Шевронів в одних п’яльцях')).toHaveValue('4');
  });

  it('adds a saved calculation to a КП with its one saved price', async () => {
    addToQuote.mockResolvedValue({ data: { id: 31, number: 'КП-2026-11-0031' } });
    listQuery.mockReturnValue({
      data: { items: [summary], page: 1, pageSize: 25, total: 1 },
      isLoading: false,
      isFetching: false,
      isError: false,
    });
    getQuery.mockReturnValue({
      data: {
        summary,
        input: {
          mode: 'Chevron',
          quantity: 120,
          stitchesPerUnit: 8000,
          hoopId: '18',
          unitsPerHoop: 4,
          stabilizerLayers: 1,
          fabricLayers: 1,
          program: 'Ready',
          programMinutes: 0,
          machineMinutes: null,
          materialMode: 'UsedBlanks',
          expenseOverrides: {},
        },
        result: calculation,
        rates: null,
      },
      isLoading: false,
    });
    renderPage(false, '/crm/embroidery?tab=saved');
    fireEvent.click(within(screen.getByRole('table')).getByText('Поло'));
    fireEvent.click(screen.getByRole('button', { name: 'Додати в КП' }));

    expect(screen.queryByRole('radio')).not.toBeInTheDocument();
    expect(screen.getByText('Категорія 2 — 112,12 грн за 1 шт')).toBeInTheDocument();
    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'КП' }));
    expect(screen.queryByText(/Знайомство/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByText('КП-2026-11-0031 · ТОВ «Агро»'));
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Додати' }));
    });

    expect(addToQuote).toHaveBeenCalledWith({ id: 31, calculationId: 7 });
    expect(screen.getByText('Вишивку додано в КП-2026-11-0031.')).toBeInTheDocument();
  });
});
