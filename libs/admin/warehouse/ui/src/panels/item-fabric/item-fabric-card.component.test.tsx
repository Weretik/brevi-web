import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ItemFabricCard } from './item-fabric-card';

import type { FabricPlanPart, ItemFabric } from '@admin/warehouse/model';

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
};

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
