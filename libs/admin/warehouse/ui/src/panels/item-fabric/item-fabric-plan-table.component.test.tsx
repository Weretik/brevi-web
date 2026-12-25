import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { ItemFabricComparisonTable } from './item-fabric-comparison-table';
import { ItemFabricPlanTable } from './item-fabric-plan-table';

import type { FabricPlanPart, ItemFabric } from '@admin/warehouse/model';

afterEach(cleanup);

const part = (patch: Partial<FabricPlanPart>): FabricPlanPart => ({
  fabricCode: 'FAB-1',
  color: 'Сірий',
  colorKey: 'сірий',
  layer: 'Upper',
  planned: 30,
  covered: 12,
  issued: 32,
  reserved: 18,
  stockId: 1,
  stockMeters: 40,
  stockAvailable: 22,
  missing: 18,
  returned: 0,
  consumed: 32,
  cutPlan: 12,
  overuse: 2,
  ...patch,
});

const plan = [
  part({}),
  part({
    fabricCode: 'FAB-2',
    layer: 'Lining',
    covered: 30,
    reserved: 0,
    missing: 0,
    issued: 4,
    returned: 1,
    consumed: 3,
    overuse: 0,
  }),
];

describe('ItemFabricPlanTable', () => {
  it('keeps main fabric and lining apart and says when the booking is lifted', () => {
    render(<ItemFabricPlanTable plan={plan} />);
    const rows = screen.getAllByRole('row');
    expect(within(rows[1]!).getByText('18 м')).toBeInTheDocument();
    expect(within(rows[2]!).getByText(/FAB-2 · Сірий \(/)).toBeInTheDocument();
    expect(within(rows[2]!).getByText('бронь знято')).toBeInTheDocument();
  });

  it('says the booking is lifted for a part nobody wrote off once the item has usage', () => {
    const free = [part({ covered: 0, issued: 0, reserved: 0 })];
    render(<ItemFabricPlanTable plan={free} used />);
    expect(screen.getByText('бронь знято')).toBeInTheDocument();
  });
});

describe('ItemFabricComparisonTable', () => {
  it('compares the fact with the plan of each part, returns included', () => {
    render(
      <ItemFabricComparisonTable
        fabric={{ plan, issues: [], outside: [], returned: 1 } as unknown as ItemFabric}
      />,
    );
    const rows = screen.getAllByRole('row');
    expect(within(rows[1]!).getByText('Понад план на 2 м')).toBeInTheDocument();
    expect(within(rows[2]!).getByText('Менше плану на 27 м')).toBeInTheDocument();
    expect(within(rows[2]!).getByText('1 м')).toBeInTheDocument();
  });
});
