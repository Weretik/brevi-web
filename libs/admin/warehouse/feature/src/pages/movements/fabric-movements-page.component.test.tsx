import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import FabricMovementsPage from './fabric-movements-page';

const api = vi.hoisted(() => {
  const row = (id: number, patch: Record<string, unknown> = {}) => ({
    id,
    stockId: 1,
    kind: 'Receipt',
    operationDate: '2026-11-10',
    createdAt: '2026-11-11T08:00:00Z',
    fabricCode: 'FAB-067',
    groupCode: 'FAB-023',
    fabricName: 'Грета',
    color: 'Синій',
    supplierName: 'Тексика',
    document: 'Н-15',
    orderId: null,
    itemId: null,
    orderNumber: null,
    modelName: null,
    destination: null,
    delta: 20,
    metersAfter: 20,
    pairMetersAfter: 20,
    perProduct: null,
    note: null,
    createdByName: 'Олена',
    isReversed: false,
    reversesMovementId: null,
    canReverse: true,
    isVoided: false,
    revision: 0,
    canEdit: true,
    ...patch,
  });
  return {
    row,
    canMove: true,
    queries: [] as unknown[],
    receive: vi.fn(),
    reverse: vi.fn(),
    edit: vi.fn(),
    voidMovement: vi.fn(),
    restore: vi.fn(),
  };
});

vi.mock('@admin/warehouse/data-access', () => ({
  useGetFabricMovementsQuery: (query: { page: number }) => {
    api.queries.push(query);
    return {
      data: {
        rows: [
          api.row(1, { revision: 1 }),
          api.row(2, {
            kind: 'Issue',
            delta: -3.5,
            metersAfter: -1,
            destination: 'Зразки',
            supplierName: null,
            document: null,
          }),
        ],
        page: query.page,
        hasMore: query.page < 2,
        permissions: { canMove: api.canMove, seesValue: false },
        total: 52,
        counts: {
          All: 52,
          Receipt: 30,
          ItemIssue: 15,
          OneOffIssue: 4,
          Adjustment: 2,
          Opening: 1,
          Cancelled: 0,
        },
      },
      isFetching: false,
      error: undefined,
      refetch: vi.fn(),
    };
  },
  useGetFabricStockQuery: () => ({
    data: {
      fabrics: [],
      meters: 0,
      pairs: 0,
      negative: 0,
      permissions: { canMove: api.canMove, seesValue: false },
    },
  }),
  useGetFabricStockChoicesQuery: () => ({
    data: {
      fabrics: [
        {
          id: 67,
          code: 'FAB-067',
          groupCode: 'FAB-023',
          name: 'Грета',
          composition: null,
          density: null,
          supplier: 'Черкаси',
          price: null,
        },
      ],
      suppliers: ['Тексика'],
      colors: ['Синій'],
    },
    isFetching: false,
  }),
  useLazyGetFabricMovementsQuery: () => [vi.fn()],
  useReceiveFabricMutation: () => [(body: unknown) => ({ unwrap: () => api.receive(body) })],
  useIssueFabricMutation: () => [vi.fn()],
  useOpenFabricStockMutation: () => [vi.fn()],
  useReverseFabricMovementMutation: () => [
    (body: unknown) => ({ unwrap: () => api.reverse(body) }),
  ],
  useGetFabricConsumptionQuery: () => ({ data: undefined, isFetching: false }),
  useEditFabricMovementMutation: () => [(body: unknown) => ({ unwrap: () => api.edit(body) })],
  useVoidFabricMovementMutation: () => [
    (body: unknown) => ({ unwrap: () => api.voidMovement(body) }),
  ],
  useRestoreFabricMovementMutation: () => [
    (body: unknown) => ({ unwrap: () => api.restore(body) }),
  ],
  useGetFabricMovementHistoryQuery: (movementId: number) => ({
    data: {
      movementId,
      revision: 1,
      canRestore: true,
      revisions: [
        {
          id: 9,
          number: 1,
          action: 'Edit',
          before: {
            fabricCode: 'FAB-067',
            color: 'Синій',
            operationDate: '2026-11-10',
            delta: 25,
            supplierName: 'Тексика',
            document: 'Н-15',
            destination: null,
            isVoided: false,
          },
          after: {
            fabricCode: 'FAB-067',
            color: 'Синій',
            operationDate: '2026-11-10',
            delta: 20,
            supplierName: 'Тексика',
            document: 'Н-15',
            destination: null,
            isVoided: false,
          },
          reason: 'Перерахували рулон',
          createdByName: 'Олена',
          createdAt: '2026-11-11T09:00:00Z',
          isUndone: false,
        },
      ],
    },
    isFetching: false,
    error: undefined,
  }),
}));

beforeEach(() => {
  api.canMove = true;
  api.queries = [];
  api.receive.mockReset();
  api.reverse.mockReset();
  api.edit.mockReset();
  api.voidMovement.mockReset();
  api.restore.mockReset();
});

const saved = {
  operationId: 'a',
  fabricCode: 'FAB-023',
  color: 'Синій',
  meters: 18,
  replayed: false,
};

describe('FabricMovementsPage', () => {
  it('shows a compact journal with the pair balance, counts on the chips and «1–50 із N»', () => {
    render(<FabricMovementsPage />, { wrapper: MemoryRouter });
    const table = screen.getByRole('table', { name: 'Рух тканини' });
    expect(within(table).getByText('Зразки')).toBeTruthy();
    expect(within(table).getByText('Розхід')).toBeTruthy();
    expect(within(table).getByText('Тексика · Н-15')).toBeTruthy();
    expect(within(table).getAllByText(/FAB-067 → FAB-023/)).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'На завдання 15' })).toBeTruthy();
    expect(screen.getByText('1–2 із 52')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Назад' })).toHaveProperty('disabled', true);
    fireEvent.click(screen.getByRole('button', { name: 'Далі' }));
    expect(api.queries.at(-1)).toMatchObject({ page: 2, kind: 'All' });
    expect(screen.getByRole('button', { name: 'Далі' })).toHaveProperty('disabled', true);
  });

  it('filters by a kind chip, the search and the period, each from the first page', async () => {
    render(<FabricMovementsPage />, { wrapper: MemoryRouter });
    fireEvent.click(screen.getByRole('button', { name: 'Далі' }));
    fireEvent.click(screen.getByRole('button', { name: 'Прихід 30' }));
    expect(api.queries.at(-1)).toMatchObject({ page: 1, kind: 'Receipt' });
    fireEvent.change(screen.getByRole('textbox', { name: 'Пошук руху тканини' }), {
      target: { value: ' ц-12 ' },
    });
    await waitFor(() => expect(api.queries.at(-1)).toMatchObject({ search: 'ц-12', page: 1 }));
    fireEvent.click(screen.getByRole('button', { name: 'Усі дати' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Свій період' }));
    fireEvent.change(screen.getByLabelText('Від'), { target: { value: '2026-11-01' } });
    expect(api.queries.at(-1)).toMatchObject({ from: '2026-11-01', to: null });
  });

  it('opens a row read-only for people who cannot move stock', () => {
    api.canMove = false;
    render(<FabricMovementsPage />, { wrapper: MemoryRouter });
    expect(screen.queryByRole('button', { name: 'Новий прихід' })).toBeNull();
    fireEvent.click(screen.getByRole('row', { name: /^Прихід: Грета/ }));
    const drawer = screen.getByRole('dialog', { name: 'Прихід' });
    expect(within(drawer).getByText('Н-15')).toBeTruthy();
    expect(within(drawer).queryByRole('button', { name: 'Редагувати' })).toBeNull();
    expect(within(drawer).queryByRole('button', { name: /Відмінити операцію/ })).toBeNull();
    expect(within(drawer).getByRole('button', { name: 'Історія правок' })).toBeTruthy();
  });

  it('retries a failed receipt with the same operation id and keeps the form for the next roll', async () => {
    api.receive.mockRejectedValueOnce(new Error('Мережа недоступна.')).mockResolvedValueOnce({
      operationId: 'a',
      fabricCode: 'FAB-023',
      color: 'Синій',
      meters: 32.5,
      replayed: false,
    });
    render(<FabricMovementsPage />, { wrapper: MemoryRouter });
    fireEvent.click(screen.getByRole('button', { name: 'Новий прихід' }));
    const drawer = screen.getByRole('dialog');
    fireEvent.change(within(drawer).getByRole('combobox', { name: 'Тканина' }), {
      target: { value: 'FAB-067' },
    });
    fireEvent.click(await screen.findByRole('option', { name: /FAB-067/ }));
    fireEvent.change(within(drawer).getByRole('combobox', { name: 'Колір' }), {
      target: { value: 'Син' },
    });
    fireEvent.click(await screen.findByRole('option', { name: 'Синій' }));
    fireEvent.change(within(drawer).getByLabelText(/Метри/), { target: { value: '12,5' } });
    fireEvent.click(within(drawer).getByRole('button', { name: 'Записати прихід' }));
    expect(await within(drawer).findByText('Мережа недоступна.')).toBeTruthy();
    fireEvent.click(within(drawer).getByRole('button', { name: 'Записати прихід' }));
    await waitFor(() => expect(api.receive).toHaveBeenCalledTimes(2));
    const [first, second] = api.receive.mock.calls.map((call) => call[0]);
    expect(second.operationId).toBe(first.operationId);
    expect(second).toMatchObject({ fabricId: 67, color: 'Синій', meters: 12.5 });
    expect(await within(drawer).findByText('Прихід записано. Залишок оновлено.')).toBeTruthy();
    expect((within(drawer).getByLabelText(/Метри/) as HTMLInputElement).value).toBe('');
  });

  it('offers «Прибрати з обліку» first and records the opposite movement when chosen', async () => {
    api.reverse.mockResolvedValue({
      operationId: null,
      fabricCode: 'FAB-023',
      color: 'Синій',
      meters: 0,
      replayed: false,
    });
    render(<FabricMovementsPage />, { wrapper: MemoryRouter });
    fireEvent.click(screen.getByRole('row', { name: /^Прихід: Грета/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Відмінити операцію…' }));
    const dialog = screen.getByRole('dialog', { name: 'Відмінити операцію?' });
    expect(within(dialog).getByRole('radio', { name: /Прибрати з обліку/ })).toHaveProperty(
      'checked',
      true,
    );
    fireEvent.click(within(dialog).getByRole('radio', { name: /зворотну операцію/ }));
    fireEvent.change(within(dialog).getByLabelText(/Причина/), { target: { value: 'Помилка' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Відмінити операцію' }));
    await waitFor(() =>
      expect(api.reverse).toHaveBeenCalledWith({ movementId: 1, reason: 'Помилка' }),
    );
    expect(api.voidMovement).not.toHaveBeenCalled();
  });

  it('edits a receipt from its panel with the revision it shows and the effect on the balance', async () => {
    api.edit.mockResolvedValue(saved);
    render(<FabricMovementsPage />, { wrapper: MemoryRouter });
    fireEvent.click(screen.getByRole('row', { name: /^Прихід: Грета/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Редагувати' }));
    const drawer = screen.getByRole('dialog');
    fireEvent.change(within(drawer).getByLabelText(/Метри/), { target: { value: '18' } });
    expect(within(drawer).getByText(/зміниться на -2 м/)).toBeTruthy();
    fireEvent.click(within(drawer).getByRole('button', { name: 'Зберегти правку' }));
    await waitFor(() => expect(api.edit).toHaveBeenCalledTimes(1));
    expect(api.edit.mock.calls[0]?.[0]).toMatchObject({
      movementId: 1,
      body: { expectedRevision: 1, meters: 18, fabricId: null, color: null },
    });
    expect(
      await within(screen.getByRole('dialog')).findByText(
        'Правку збережено. Залишки перераховано.',
      ),
    ).toBeTruthy();
  });

  it('takes a movement out of the account with a reason by default', async () => {
    api.voidMovement.mockResolvedValue(saved);
    render(<FabricMovementsPage />, { wrapper: MemoryRouter });
    fireEvent.click(screen.getByRole('row', { name: /^Розхід: Грета/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Відмінити операцію…' }));
    const dialog = screen.getByRole('dialog', { name: 'Відмінити операцію?' });
    expect(within(dialog).getByText(/залишок зміниться на \+3,5 м/)).toBeTruthy();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Відмінити операцію' }));
    expect(api.voidMovement).not.toHaveBeenCalled();
    fireEvent.change(within(dialog).getByLabelText(/Причина/), { target: { value: 'Дубль' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Відмінити операцію' }));
    await waitFor(() =>
      expect(api.voidMovement).toHaveBeenCalledWith({
        movementId: 2,
        body: expect.objectContaining({ expectedRevision: 0, reason: 'Дубль' }),
      }),
    );
    expect(await screen.findByText('Операцію прибрано з обліку. Залишок оновлено.')).toBeTruthy();
  });

  it('shows the history before and after and takes the last edit back', async () => {
    api.restore.mockResolvedValue(saved);
    render(<FabricMovementsPage />, { wrapper: MemoryRouter });
    fireEvent.click(screen.getByRole('row', { name: /^Прихід: Грета/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Історія правок' }));
    const drawer = screen.getByRole('dialog');
    const table = within(drawer).getByRole('table', { name: 'Історія правок' });
    expect(within(table).getByText('Перерахували рулон')).toBeTruthy();
    expect(within(table).getByText(/\+25 м/)).toBeTruthy();
    fireEvent.click(within(drawer).getByRole('button', { name: 'Скасувати останню правку' }));
    await waitFor(() =>
      expect(api.restore).toHaveBeenCalledWith({
        movementId: 1,
        body: expect.objectContaining({ expectedRevision: 1 }),
      }),
    );
  });

  it('keeps the rare actions in «Ще», opens the opening panel there and has no «Зведення витрати»', () => {
    api.canMove = true;
    render(<FabricMovementsPage />, { wrapper: MemoryRouter });
    expect(screen.queryByRole('button', { name: 'Зведення витрати' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Разова витрата' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Ще' }));
    expect(screen.getByRole('menuitem', { name: /Разова витрата/ })).toBeTruthy();
    expect(screen.getByRole('menuitem', { name: /Вивантажити рух в Excel/ })).toBeTruthy();
    fireEvent.click(screen.getByRole('menuitem', { name: /Внести початковий залишок/ }));
    expect(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Внести початковий залишок' }),
    ).toBeTruthy();
  });

  it('opens on «Початкові» from the old «Початкові залишки» address', () => {
    api.queries.length = 0;
    render(
      <MemoryRouter initialEntries={['/warehouse/movements?kind=Opening']}>
        <FabricMovementsPage />
      </MemoryRouter>,
    );
    expect(api.queries[0]).toMatchObject({ kind: 'Opening', page: 1 });
  });

  it('opens with the search from «Уся історія» of a pair', () => {
    api.queries.length = 0;
    render(
      <MemoryRouter
        initialEntries={['/warehouse/movements?search=FAB-023%20%D0%A1%D0%B8%D0%BD%D1%96%D0%B9']}
      >
        <FabricMovementsPage />
      </MemoryRouter>,
    );
    expect(api.queries[0]).toMatchObject({ search: 'FAB-023 Синій', page: 1 });
    expect(screen.getByRole('textbox', { name: 'Пошук руху тканини' })).toHaveProperty(
      'value',
      'FAB-023 Синій',
    );
  });
});
