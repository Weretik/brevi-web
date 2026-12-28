import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ItemFabricCard } from './item-fabric-card';

import type { FabricPlanPart, ItemFabric, ItemOutsideFabric } from '@admin/warehouse/model';

afterEach(cleanup);

const part: FabricPlanPart = {
  fabricCode: 'FAB-023',
  color: 'Сірий',
  colorKey: 'сірий',
  layer: 'Upper',
  planned: 22,
  covered: 0,
  issued: 0,
  reserved: 22,
  stockId: 1,
  stockMeters: 10,
  stockAvailable: -12,
  missing: 22,
  returned: 0,
  consumed: 0,
  cutPlan: 0,
  overuse: 0,
};

const fabric: ItemFabric = {
  orderId: 5,
  itemId: 3,
  orderNumber: 36,
  clientName: 'Геофізика',
  modelName: 'Куртка',
  orderVersion: 1,
  isOpen: true,
  fabricCode: 'FAB-023',
  fabricName: 'Грета',
  quantity: 10,
  hasNorm: true,
  planVersion: 0,
  planMissing: null,
  plan: [part],
  issued: 0,
  issues: [],
  canIssue: true,
  cut: 0,
  returned: 0,
  pairs: [],
  canReturn: false,
  outside: [],
};

const outsideRow = (patch: Partial<ItemOutsideFabric>): ItemOutsideFabric => ({
  fabricCode: 'FAB-080',
  fabricName: 'Полет Черкассы',
  color: 'Сірий',
  colorKey: 'сірий',
  layer: 'Upper',
  replaces: true,
  planFabricCode: null,
  planColorKey: null,
  issued: 51.2,
  returned: 0,
  consumed: 51.2,
  overuse: 0,
  ...patch,
});

describe('ItemFabricCard', () => {
  it('keeps the plan and the fact in two blocks and transfers the plan from its own block', () => {
    const onTransferPlan = vi.fn();
    render(<ItemFabricCard fabric={fabric} onIssue={vi.fn()} onTransferPlan={onTransferPlan} />);
    const plan = screen.getByRole('region', { name: 'План: запланована тканина' });
    const fact = screen.getByRole('region', { name: 'Факт: списана тканина' });
    expect(within(plan).getByText('Заброньовано 22 м')).toBeTruthy();
    expect(within(plan).getByText('не вистачає 12 м')).toBeTruthy();
    expect(within(fact).getByText('Ще не списано')).toBeTruthy();
    expect(within(fact).queryByRole('table')).toBeNull();
    fireEvent.click(within(plan).getByRole('button', { name: 'Перенести план у витрату' }));
    expect(onTransferPlan).toHaveBeenCalledTimes(1);
  });

  it('keeps the fact of the planned fabric apart from fabrics that are not in the plan', () => {
    const used = { ...part, planned: 25, issued: 24.69, consumed: 24.69, reserved: 0, covered: 25 };
    const line = (id: number, purpose: string, layer: string, meters: number) => ({
      id,
      purpose,
      layer,
      fabricCode: `FAB-${id}`,
      fabricName: '',
      color: 'Сірий',
      meters,
      movements: [
        {
          id,
          operationDate: '2026-12-20',
          fabricCode: `FAB-${id}`,
          fabricName: 'Діксон',
          color: 'Сірий',
          meters,
          createdByName: 'Юлія',
        },
      ],
    });
    const issues = [
      { isReversed: false, usedProducts: null, lines: [line(1, 'Planned', 'Upper', 24.69)] },
      { isReversed: false, usedProducts: null, lines: [line(2, 'Additional', 'Lining', 51.2)] },
    ] as unknown as ItemFabric['issues'];
    const outside = [outsideRow({ fabricCode: 'FAB-2', layer: 'Lining', replaces: false })];
    render(<ItemFabricCard fabric={{ ...fabric, plan: [used], issues, issued: 75.89, outside }} />);
    const fact = screen.getByRole('region', { name: 'Факт: списана тканина' });
    expect(within(fact).getByText('Ще 51,2 м тканин, яких немає в плані')).toBeTruthy();
    const rows = within(
      within(fact).getByRole('table', { name: 'Порівняння плану й факту' }),
    ).getAllByRole('row');
    expect(rows[1]?.textContent).toContain('Менше плану на 0,31 м');
    expect(rows[2]?.textContent).toContain('FAB-2 · Сірий (Підкладка)');
    expect(rows[2]?.textContent).toContain('Немає в плані');
    expect(within(fact).queryByText(/Понад план/)).toBeNull();
  });

  it('shows a replacement and its return in a row of its own, not in the replaced fabric', () => {
    // «Флекс» of task 2 (client corrections, item 41).
    const planned = { ...part, fabricCode: 'FAB-064', color: 'Темно-сірий', planned: 17.5 };
    const used = { ...planned, issued: 17.51, consumed: 17.51, overuse: 0.01, reserved: 0 };
    const outside = [outsideRow({ issued: 2, returned: 1, consumed: 1, overuse: 1 })];
    const issues = [
      {
        isReversed: false,
        usedProducts: null,
        lines: [{ purpose: 'Planned', layer: 'Upper', movements: [{ id: 1, operationDate: '' }] }],
      },
    ] as unknown as ItemFabric['issues'];
    render(<ItemFabricCard fabric={{ ...fabric, plan: [used], issues, returned: 1, outside }} />);
    const table = screen.getByRole('table', { name: 'Порівняння плану й факту' });
    const cells = within(table)
      .getAllByRole('row')
      .slice(1)
      .map((row) => [...row.querySelectorAll('td')].map((x) => x.textContent));
    expect(cells).toEqual([
      ['FAB-064 · Темно-сірий', '17,5 м', '17,51 м', '—', '17,51 м', 'Понад план на 0,01 м'],
      ['FAB-080 · Сірий', '—', '2 м', '1 м', '1 м', 'Заміна. Понад план на 1 м'],
    ]);
  });

  it('offers no transfer without the right or with nothing left', () => {
    render(<ItemFabricCard fabric={fabric} />);
    expect(screen.queryByRole('button', { name: 'Перенести план у витрату' })).toBeNull();
  });

  it('says plainly when the item has no plan', () => {
    render(
      <ItemFabricCard fabric={{ ...fabric, plan: [], planMissing: 'Для моделі немає норми.' }} />,
    );
    expect(screen.getByText(/Плану немає\. Для моделі немає норми\./)).toBeTruthy();
    expect(screen.queryByRole('table', { name: 'План тканини' })).toBeNull();
  });
});
