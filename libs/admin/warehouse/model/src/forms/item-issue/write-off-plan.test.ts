import { describe, expect, it } from 'vitest';

import { issueLineFor } from './item-issue-form';
import { writeOffPlan, writeOffShare } from './write-off-plan';

import type { FabricPlanPart, ItemFabric } from '../../entities/issues/item-fabric';
import type { FabricStockFabric } from '../../entities/stock/fabric-stock';

const part = (color: string, planned: number, layer: FabricPlanPart['layer'] = 'Upper') =>
  ({
    fabricCode: 'FAB-064',
    color,
    colorKey: color.toLowerCase(),
    layer,
    planned,
  }) as FabricPlanPart;

const colors = ['Темно-сірий', 'Чорний', 'Сірий'].map((color) => ({
  color,
  colorKey: color.toLowerCase(),
  meters: 100,
}));
const fabrics = [
  { fabricCode: 'FAB-064', codes: ['FAB-064'], colors },
] as unknown as FabricStockFabric[];

/** 20 jackets «Лінкей»: 1,35 m of dark grey and 1,55 m of black per jacket. */
const linkey: Pick<ItemFabric, 'plan' | 'quantity'> = {
  quantity: 20,
  plan: [part('Темно-сірий', 27), part('Чорний', 31)],
};

const line = (colorKey: string, meters: string, layer: FabricPlanPart['layer'] = 'Upper') => ({
  ...issueLineFor(null, fabrics, '2026-12-28'),
  fabricCode: 'FAB-064',
  colorKey,
  meters,
  layer,
});

describe('writeOffPlan', () => {
  it('compares each colour with the plan of the products of this write-off', () => {
    const lines = [line('темно-сірий', '14'), line('чорний', '15')];
    const rows = writeOffPlan({ products: '10', note: '', lines }, linkey, fabrics);
    expect(rows.map((x) => [x.color, x.plan, x.actual, x.difference])).toEqual([
      ['Темно-сірий', 13.5, 14, 0.5],
      ['Чорний', 15.5, 15, -0.5],
    ]);
  });

  it('adds rows of one colour and says nothing about a colour not entered yet', () => {
    const lines = [line('темно-сірий', '10'), line('темно-сірий', '3,5'), line('чорний', '')];
    const rows = writeOffPlan({ products: '10', note: '', lines }, linkey, fabrics);
    expect(rows.map((x) => [x.actual, x.difference])).toEqual([
      [13.5, 0],
      [null, null],
    ]);
  });

  it('never mixes a replacement or another layer into a planned colour', () => {
    const instead = { ...line('чорний', '5'), partKey: 'FAB-064|темно-сірий' };
    const lines = [instead, line('сірий', '5'), line('темно-сірий', '4', 'Lining')];
    const rows = writeOffPlan({ products: '10', note: '', lines }, linkey, fabrics);
    expect(rows.map((x) => x.actual)).toEqual([null, null]);
  });

  it.each(['', '0', '21', '2,5', '-1'])('shows nothing for a wrong number «%s»', (products) => {
    expect(writeOffPlan({ products, note: '', lines: [] }, linkey, fabrics)).toEqual([]);
  });

  it('rounds the share to hundredths, half up', () => {
    expect(writeOffShare(10, 1, 3)).toBe(3.33);
    expect(writeOffShare(0.05, 1, 2)).toBe(0.03);
  });
});
