import { describe, expect, it } from 'vitest';

import { createPlanTransferValues, planLeftToTransfer } from './plan-transfer';

import type { FabricPlanPart, ItemFabric } from '../../entities/issues/item-fabric';
import type { FabricStockFabric } from '../../entities/stock/fabric-stock';

const part = (patch: Partial<FabricPlanPart> = {}): FabricPlanPart => ({
  fabricCode: 'FAB-023',
  color: 'Темно-сірий',
  colorKey: 'темно-сірий',
  layer: 'Upper',
  planned: 18,
  covered: 0,
  issued: 0,
  reserved: 18,
  stockId: 1,
  stockMeters: 40,
  stockAvailable: 22,
  missing: 18,
  returned: 0,
  consumed: 0,
  cutPlan: 0,
  overuse: 0,
  ...patch,
});

const card = (plan: FabricPlanPart[], patch: Partial<ItemFabric> = {}) =>
  ({ plan, issues: [], pairs: [], ...patch }) as unknown as ItemFabric;

const fabrics = [
  {
    fabricCode: 'FAB-023',
    codes: ['FAB-023', 'FAB-067'],
    colors: [{ color: 'Темно-сірий', colorKey: 'темно-сірий', meters: 40 }],
  },
] as unknown as FabricStockFabric[];

describe('plan transfer', () => {
  it('fills a row for every part still booked, on its planned pair', () => {
    const covered = part({ colorKey: 'чорний', color: 'Чорний', missing: 0, covered: 3 });
    const values = createPlanTransferValues(
      card([part({ missing: 18.5 }), covered]),
      fabrics,
      '2026-12-23',
    );
    expect(values.lines).toHaveLength(1);
    expect(values.lines[0]).toMatchObject({
      partKey: 'FAB-023|темно-сірий',
      fabricCode: 'FAB-023',
      colorKey: 'темно-сірий',
      meters: '18,5',
      usedOn: '2026-12-23',
    });
  });

  it('offers nothing of a part the server counts as written off', () => {
    expect(planLeftToTransfer(card([part({ missing: 0, covered: 18, issued: 5 })]))).toEqual([]);
  });
});
