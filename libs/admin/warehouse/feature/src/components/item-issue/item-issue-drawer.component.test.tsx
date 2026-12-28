import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { ItemIssueDrawer } from './item-issue-drawer';

import type { FabricStockFabric, ItemFabric } from '@admin/warehouse/model';

const api = vi.hoisted(() => ({ issue: vi.fn() }));

vi.mock('@admin/warehouse/data-access', () => ({
  useIssueFabricToItemMutation: () => [
    (arg: unknown) => ({ unwrap: () => Promise.resolve(api.issue(arg)) }),
    { isLoading: false },
  ],
}));

const fabrics: FabricStockFabric[] = [
  {
    fabricCode: 'FAB-023',
    codes: ['FAB-023', 'FAB-067'],
    fabricName: 'Грета',
    composition: null,
    density: null,
    supplier: null,
    meters: 10,
    booked: 0,
    free: 10,
    colors: [
      {
        color: 'Темно-сірий',
        colorKey: 'темно-сірий',
        meters: 10,
        version: 'v1',
        sources: [],
        booked: 0,
        free: 10,
        toOrder: 0,
        lastMovement: null,
        bookings: [],
      },
    ],
  },
];

const card: ItemFabric = {
  orderId: 5,
  itemId: 3,
  orderNumber: 12,
  clientName: 'Геофізика',
  modelName: 'Куртка',
  orderVersion: 2,
  isOpen: true,
  fabricCode: 'FAB-023',
  fabricName: 'Грета',
  quantity: 10,
  hasNorm: true,
  planVersion: 0,
  planMissing: null,
  plan: [
    {
      fabricCode: 'FAB-023',
      color: 'Темно-сірий',
      colorKey: 'темно-сірий',
      layer: 'Upper',
      planned: 30,
      covered: 0,
      issued: 0,
      reserved: 30,
      stockId: 1,
      stockMeters: 10,
      stockAvailable: -20,
      missing: 30,
      returned: 0,
      consumed: 0,
      cutPlan: 0,
      overuse: 0,
    },
  ],
  issued: 0,
  issues: [],
  canIssue: true,
  cut: 0,
  returned: 0,
  pairs: [],
  canReturn: false,
  outside: [],
};

const enterProducts = (value: string) =>
  fireEvent.change(screen.getByLabelText(/^Кількість виробів цього списання/), {
    target: { value },
  });

describe('ItemIssueDrawer', () => {
  it('records the actual usage at once, on the day given, with no cut count', async () => {
    const onSaved = vi.fn();
    api.issue.mockReturnValue(card);
    render(<ItemIssueDrawer card={card} fabrics={fabrics} onClose={vi.fn()} onSaved={onSaved} />);

    expect(screen.queryByLabelText(/Розкроєно виробів/)).toBeNull();
    expect(screen.queryByLabelText(/що з плану/)).toBeNull();
    expect(screen.queryByText(/додаткова/i)).toBeNull();
    enterProducts('4');
    fireEvent.change(screen.getByLabelText(/^Метри/), { target: { value: '9,5' } });
    fireEvent.change(screen.getByLabelText(/^Дата витрати/), { target: { value: '2026-12-02' } });
    fireEvent.click(screen.getByRole('button', { name: 'Списати' }));

    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(api.issue).toHaveBeenCalledWith(
      expect.objectContaining({
        orderId: 5,
        itemId: 3,
        body: expect.objectContaining({
          issuedQuantity: null,
          usedProducts: 4,
          issuedOn: '2026-12-02',
          planVersion: 0,
          lines: [
            expect.objectContaining({
              meters: 9.5,
              planColorKey: null,
              layer: 'Upper',
              expectedVersion: 'v1',
              usedOn: '2026-12-02',
            }),
          ],
        }),
      }),
    );
  });

  it('adds another row on the same day', () => {
    render(<ItemIssueDrawer card={card} fabrics={fabrics} onClose={vi.fn()} onSaved={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Додати рядок' }));
    expect(screen.getAllByLabelText(/^Дата витрати/)).toHaveLength(2);
  });

  it('warns about the shortage and does not let the master record more than the stock holds', () => {
    render(<ItemIssueDrawer card={card} fabrics={fabrics} onClose={vi.fn()} onSaved={vi.fn()} />);

    fireEvent.change(screen.getByLabelText(/^Метри/), { target: { value: '12' } });

    expect(
      screen.getByText(
        'FAB-023 · Темно-сірий: не вистачає 2 м, на складі 10 м. Зменште метри, оберіть іншу тканину або спершу внесіть прихід.',
      ),
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Списати' }).hasAttribute('disabled')).toBe(true);
  });

  it('opens filled from the plan, lets the metres be corrected and spends them once confirmed', async () => {
    api.issue.mockClear();
    const plan = [{ ...card.plan[0]!, planned: 9.5, missing: 9.5, reserved: 9.5 }];
    render(
      <ItemIssueDrawer
        card={{ ...card, plan }}
        fabrics={fabrics}
        fromPlan
        onClose={vi.fn()}
        onSaved={vi.fn()}
      />,
    );
    const meters = screen.getByLabelText<HTMLInputElement>(/^Метри/);
    expect(meters.value).toBe('9,5');
    expect(api.issue).not.toHaveBeenCalled();
    enterProducts('3');
    fireEvent.change(meters, { target: { value: '8' } });
    fireEvent.click(screen.getByRole('button', { name: 'Списати' }));
    await waitFor(() => expect(api.issue).toHaveBeenCalledTimes(1));
    expect(api.issue.mock.calls[0]![0].body.lines).toEqual([
      expect.objectContaining({ meters: 8, planColorKey: 'темно-сірий' }),
    ]);
  });

  it('fills a row per fabric and colour of the plan and names the one the stock does not have', () => {
    api.issue.mockClear();
    const planned = card.plan[0]!;
    const plan = [
      { ...planned, planned: 5, missing: 5 },
      { ...planned, color: 'Чорний', colorKey: 'чорний', planned: 3, missing: 3 },
      { ...planned, color: 'Помаранчевий', colorKey: 'помаранчевий', planned: 4, missing: 4 },
    ];
    const black = { ...fabrics[0]!.colors[0]!, color: 'Чорний', colorKey: 'чорний' };
    const held = [{ ...fabrics[0]!, colors: [...fabrics[0]!.colors, black] }];
    render(
      <ItemIssueDrawer
        card={{ ...card, plan }}
        fabrics={held}
        fromPlan
        onClose={vi.fn()}
        onSaved={vi.fn()}
      />,
    );
    const meters = screen.getAllByLabelText<HTMLInputElement>(/^Метри/).map((x) => x.value);
    expect(meters).toEqual(['5', '3', '4']);
    expect(
      screen.getByText(/FAB-023 · Помаранчевий: на складі немає, за планом потрібно 4 м/),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Списати' }));
    expect(api.issue).not.toHaveBeenCalled();
  });

  it('blocks the transfer while the stock holds less than the plan', () => {
    render(
      <ItemIssueDrawer
        card={card}
        fabrics={fabrics}
        fromPlan
        onClose={vi.fn()}
        onSaved={vi.fn()}
      />,
    );
    expect(
      screen.getByText(/^FAB-023 · Темно-сірий: не вистачає 20 м, на складі 10 м/),
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Списати' }).hasAttribute('disabled')).toBe(true);
  });

  it('asks how many products it is for and shows the difference before anything is spent', () => {
    api.issue.mockClear();
    render(<ItemIssueDrawer card={card} fabrics={fabrics} onClose={vi.fn()} onSaved={vi.fn()} />);
    fireEvent.change(screen.getByLabelText(/^Метри/), { target: { value: '7' } });
    enterProducts('11');
    fireEvent.click(screen.getByRole('button', { name: 'Списати' }));
    expect(screen.getByText('Вкажіть ціле число від 1 до 10.')).toBeTruthy();
    expect(screen.queryByRole('table', { name: 'Порівняння цього списання з планом' })).toBeNull();

    enterProducts('2');

    const table = screen.getByRole('table', { name: 'Порівняння цього списання з планом' });
    expect(table.textContent).toContain('6 м');
    expect(table.textContent).toContain('Перевитрата 1 м');
    expect(api.issue).not.toHaveBeenCalled();
  });
});
