import { describe, expect, it } from 'vitest';

import { createPlanTransferValues, planLeftToTransfer } from './plan-transfer';
import { planFactState } from '../../mappers/movements/item-plan-fact';

import type { FabricIssue } from '../../entities/issues/fabric-issue';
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

const additional = (meters: number, fabricCode: string, patch: Partial<FabricIssue> = {}) =>
  ({
    isReversed: false,
    lines: [
      {
        purpose: 'Additional',
        movements: [{ stockId: 7, fabricCode, color: 'Темно-сірий', meters, isVoided: false }],
      },
    ],
    ...patch,
  }) as unknown as FabricIssue;

const card = (plan: FabricPlanPart[], issues: FabricIssue[] = []) =>
  ({ plan, issues }) as unknown as ItemFabric;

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

  it('offers nothing that was already written off outside the plan', () => {
    expect(planLeftToTransfer(card([part()], [additional(18, 'FAB-023')]))).toEqual([]);
    expect(planLeftToTransfer(card([part()], [additional(18, 'FAB-067')]), fabrics)).toEqual([]);
    expect(planLeftToTransfer(card([part()], [additional(5, 'FAB-023')]))[0]?.meters).toBe(13);
  });

  it('counts a reversed write-off as never made', () => {
    const issues = [additional(18, 'FAB-023', { isReversed: true })];
    expect(planLeftToTransfer(card([part()], issues))[0]?.meters).toBe(18);
  });
});

describe('planFactState', () => {
  const text = (patch: Partial<FabricPlanPart>, issues: FabricIssue[] = []) =>
    planFactState(part(patch), card([], issues)).text;

  it('says in words how the fact stands to the plan', () => {
    expect(text({})).toBe('Ще не списано');
    expect(text({ issued: 2, consumed: 2 })).toBe('Менше плану на 16 м');
    expect(text({ issued: 18, consumed: 18 })).toBe('Точно за планом');
    expect(text({ issued: 20, consumed: 20, overuse: 2 })).toBe('Понад план на 2 м');
    expect(text({}, [additional(18, 'FAB-023')])).toBe('Списано поза планом 18 м');
  });
});
