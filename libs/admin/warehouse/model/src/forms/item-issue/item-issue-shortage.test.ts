import { describe, expect, it } from 'vitest';

import { issueShortages, shortageText } from './item-issue-shortage';

import type { ItemIssueFormValues } from './item-issue-form';
import type { FabricStockFabric } from '../../entities/stock/fabric-stock';

const color = (name: string, meters: number) => ({
  color: name,
  colorKey: name.toLowerCase(),
  meters,
  version: 'v',
  sources: [],
  booked: 0,
  free: meters,
  toOrder: 0,
  lastMovement: null,
  bookings: [],
});

const fabrics: FabricStockFabric[] = [
  {
    fabricCode: 'FAB-023',
    codes: ['FAB-023'],
    fabricName: 'Грета',
    composition: null,
    density: null,
    supplier: null,
    meters: 12,
    booked: 0,
    free: 12,
    colors: [color('Сірий', 12), color('Червоний', -1)],
  },
];

const line = (key: string, colorKey: string, meters: string) => ({
  key,
  partKey: null,
  fabricCode: 'FAB-023',
  colorKey,
  meters,
  layer: 'Upper' as const,
  note: '',
  usedOn: '2026-12-01',
});

const values = (...lines: ReturnType<typeof line>[]): ItemIssueFormValues => ({
  products: '',
  note: '',
  lines,
});

describe('issueShortages', () => {
  it('is empty while the metres fit, the whole stock included', () => {
    expect(issueShortages(values(line('a', 'сірий', '12')), fabrics)).toEqual([]);
  });

  it('sums the lines of one pair and names the shortage and the stock', () => {
    const [shortage] = issueShortages(
      values(line('a', 'сірий', '7'), line('b', 'сірий', '7')),
      fabrics,
    );
    expect(shortage).toMatchObject({ lineKeys: ['a', 'b'], missing: 2, held: 12 });
    expect(shortageText(shortage)).toBe(
      'FAB-023 · Сірий: не вистачає 2 м, на складі 12 м. Зменште метри, оберіть іншу тканину або спершу внесіть прихід.',
    );
  });

  it('holds nothing for a pair that is already below zero', () => {
    const [shortage] = issueShortages(values(line('a', 'червоний', '1,5')), fabrics);
    expect(shortage).toMatchObject({ missing: 1.5, held: 0 });
  });

  it('ignores empty or invalid metres', () => {
    expect(
      issueShortages(values(line('a', 'сірий', ''), line('b', 'сірий', 'x')), fabrics),
    ).toEqual([]);
  });
});
