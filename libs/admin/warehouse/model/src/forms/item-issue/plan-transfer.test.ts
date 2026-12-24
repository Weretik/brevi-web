import { describe, expect, it } from 'vitest';

import { createPlanTransferValues, planLeftToTransfer } from './plan-transfer';
import {
  factTotals,
  planFactState,
  unplannedFabrics,
} from '../../mappers/movements/item-plan-fact';

import type { FabricIssue, FabricIssueLine } from '../../entities/issues/fabric-issue';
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

const outside = (meters: number, patch: Partial<FabricIssueLine> = {}) =>
  ({
    isReversed: false,
    lines: [
      {
        purpose: 'Additional',
        fabricCode: 'FAB-064',
        color: 'Василькова',
        layer: 'Lining',
        meters,
        ...patch,
      },
    ],
  }) as unknown as FabricIssue;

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

describe('planFactState', () => {
  const text = (patch: Partial<FabricPlanPart>) => planFactState(part(patch)).text;

  it('says in words how the fact stands to the plan', () => {
    expect(text({})).toBe('Ще не списано');
    expect(text({ issued: 2, consumed: 2 })).toBe('Менше плану на 16 м');
    expect(text({ issued: 18, consumed: 18 })).toBe('Точно за планом');
    expect(text({ issued: 20, consumed: 20, overuse: 2 })).toBe('Понад план на 2 м');
  });
});

describe('fabrics outside the plan', () => {
  it('keeps each pair and layer on its own and never adds them to the planned fact', () => {
    const fabric = card([part({ issued: 24.69, consumed: 24.69 })], {
      issued: 75.89,
      returned: 1,
      issues: [
        outside(30),
        outside(20, { layer: 'Insulation' }),
        outside(1.2),
        { ...outside(9), isReversed: true },
      ],
      pairs: [
        {
          fabricCode: 'FAB-064',
          colorKey: 'василькова',
          color: 'Василькова',
          issued: 51.2,
          returned: 1,
          consumed: 50.2,
        },
      ],
    });
    expect(unplannedFabrics(fabric).map((x) => [x.layer, x.issued, x.returned])).toEqual([
      ['Lining', 31.2, 1],
      ['Insulation', 20, 0],
    ]);
    expect(factTotals(fabric)).toEqual({ planned: 24.69, unplanned: 50.2 });
  });
});
