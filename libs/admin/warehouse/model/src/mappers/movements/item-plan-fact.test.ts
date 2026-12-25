import { describe, expect, it } from 'vitest';

import { factTotals, outsideState, planFactState } from './item-plan-fact';

import type { FabricPlanPart, ItemOutsideFabric } from '../../entities/issues/item-fabric';

const part = (patch: Partial<FabricPlanPart> = {}): FabricPlanPart => ({
  fabricCode: 'FAB-064',
  color: 'Темно-сірий',
  colorKey: 'темно-сірий',
  layer: 'Upper',
  planned: 17.5,
  covered: 17.5,
  issued: 0,
  reserved: 0,
  stockId: 1,
  stockMeters: 40,
  stockAvailable: 40,
  missing: 0,
  returned: 0,
  consumed: 0,
  cutPlan: 0,
  overuse: 0,
  ...patch,
});

const outside = (patch: Partial<ItemOutsideFabric> = {}): ItemOutsideFabric => ({
  fabricCode: 'FAB-080',
  fabricName: 'Полет Черкассы',
  color: 'Сірий',
  colorKey: 'сірий',
  layer: 'Upper',
  replaces: true,
  planFabricCode: 'FAB-064',
  planColorKey: 'темно-сірий',
  issued: 2,
  returned: 1,
  consumed: 1,
  overuse: 1,
  ...patch,
});

describe('planFactState', () => {
  const text = (patch: Partial<FabricPlanPart>) => planFactState(part(patch)).text;

  it('says in words how the fact stands to the plan', () => {
    expect(text({})).toBe('Ще не списано');
    expect(text({ issued: 2, consumed: 2 })).toBe('Менше плану на 15,5 м');
    expect(text({ issued: 17.5, consumed: 17.5 })).toBe('Точно за планом');
    expect(text({ issued: 20, consumed: 20, overuse: 2.5 })).toBe('Понад план на 2,5 м');
  });

  it('tells a part that was replaced whole from one nobody wrote off', () => {
    expect(planFactState(part(), [outside()]).text).toBe('Замінено іншою тканиною');
    expect(planFactState(part(), [outside({ planColorKey: 'чорний' })]).text).toBe('Ще не списано');
  });
});

describe('outsideState', () => {
  it('names a replacement, what it replaced and its overuse', () => {
    expect(outsideState(outside(), [part()])).toEqual({
      text: 'Заміна: замість FAB-064 · Темно-сірий. Понад план на 1 м',
      tone: 'over',
    });
    const unclear = outside({ planFabricCode: null, planColorKey: null, overuse: 0 });
    expect(outsideState(unclear, [part()]).text).toBe('Заміна');
    expect(outsideState(outside({ replaces: false, layer: 'Lining' }), [part()]).text).toBe(
      'Немає в плані',
    );
  });
});

describe('factTotals', () => {
  it('adds a replacement to the fact of the plan and keeps other layers apart', () => {
    const lining = outside({ layer: 'Lining', replaces: false, consumed: 12.9 });
    const plan = [part({ issued: 17.51, consumed: 17.51 })];
    expect(factTotals({ plan, outside: [outside(), lining] })).toEqual({
      planned: 18.51,
      unplanned: 12.9,
    });
  });
});
