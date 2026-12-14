import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { ItemFabricPlanTable } from './item-fabric-plan-table';

import type { FabricPlanPart } from '@admin/warehouse/model';

afterEach(cleanup);

const part = (patch: Partial<FabricPlanPart>): FabricPlanPart => ({
  fabricCode: 'FAB-1',
  color: 'Сірий',
  colorKey: 'сірий',
  layer: 'Upper',
  planned: 30,
  covered: 12,
  issued: 14,
  reserved: 18,
  stockId: 1,
  stockMeters: 40,
  stockAvailable: 22,
  missing: 18,
  returned: 0,
  consumed: 14,
  cutPlan: 12,
  overuse: 2,
  ...patch,
});

describe('ItemFabricPlanTable', () => {
  it('keeps main fabric and lining apart and marks overuse of each', () => {
    render(
      <ItemFabricPlanTable
        plan={[
          part({}),
          part({ fabricCode: 'FAB-2', layer: 'Lining', overuse: 0, returned: 1, consumed: 3 }),
        ]}
      />,
    );
    const rows = screen.getAllByRole('row');
    expect(within(rows[1]).getByText(/^\+2/)).toBeInTheDocument();
    expect(within(rows[2]).getByText(/FAB-2 · Сірий \(/)).toBeInTheDocument();
    expect(within(rows[2]).getAllByText('—')).toHaveLength(1);
  });
});
