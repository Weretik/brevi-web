import { describe, expect, it } from 'vitest';

import { itemIssueBody } from './item-issue-body';
import {
  createItemIssueValues,
  hasItemIssueErrors,
  issueLineFor,
  issueLinePart,
  validateItemIssue,
} from './item-issue-form';

import type { FabricPlanPart, ItemFabric } from '../../entities/issues/item-fabric';
import type { FabricStockFabric } from '../../entities/stock/fabric-stock';

const fabrics: FabricStockFabric[] = [
  {
    fabricCode: 'FAB-023',
    codes: ['FAB-023', 'FAB-067'],
    fabricName: 'Грета',
    composition: null,
    density: null,
    supplier: null,
    meters: 15,
    booked: 0,
    free: 15,
    colors: [
      {
        color: 'Темно-сірий',
        colorKey: 'темно-сірий',
        meters: 10,
        version: 'v1',
        sources: [],
        booked: 0,
        free: 10,
        toOrder: 0,
        lastMovement: null,
        bookings: [],
      },
      {
        color: 'Сірий',
        colorKey: 'сірий',
        meters: 5,
        version: 'v2',
        sources: [],
        booked: 0,
        free: 5,
        toOrder: 0,
        lastMovement: null,
        bookings: [],
      },
    ],
  },
];

const part = (color: string, planned: number, missing = planned): FabricPlanPart => ({
  fabricCode: 'FAB-023',
  color,
  colorKey: color.toLowerCase(),
  layer: 'Upper',
  planned,
  covered: planned - missing,
  issued: 0,
  reserved: missing,
  stockId: 1,
  stockMeters: 10,
  stockAvailable: 3,
  missing,
  returned: 0,
  consumed: 0,
  cutPlan: 0,
  overuse: 0,
});

const card: ItemFabric = {
  orderId: 7,
  itemId: 9,
  orderNumber: 10,
  clientName: 'Геофізика',
  modelName: 'Куртка «Віол»',
  orderVersion: 3,
  isOpen: true,
  fabricCode: 'FAB-023',
  fabricName: 'Грета',
  quantity: 10,
  hasNorm: true,
  planVersion: 1,
  planMissing: null,
  plan: [part('Темно-сірий', 30), part('Червоний', 3, 0)],
  issued: 0,
  issues: [],
  canIssue: true,
  cut: 0,
  returned: 0,
  pairs: [],
  canReturn: false,
  outside: [],
};

describe('actual usage form', () => {
  it('starts with one row for the first missing part on its planned pair, metres empty, today', () => {
    const values = createItemIssueValues(card, fabrics, '2026-11-11');
    expect(values.lines).toHaveLength(1);
    expect(values.lines[0]).toMatchObject({
      partKey: null,
      layer: 'Upper',
      fabricCode: 'FAB-023',
      colorKey: 'темно-сірий',
      meters: '',
      usedOn: '2026-11-11',
    });
    expect(Object.keys(validateItemIssue(values, fabrics, 10).line)).toHaveLength(1);
  });

  it('sends rows of any held pair on their own days with no cut count', () => {
    const base = createItemIssueValues(card, fabrics, '2026-11-11');
    const first = { ...base.lines[0]!, meters: '7', usedOn: '2026-11-09' };
    const second = {
      ...first,
      key: 'b',
      partKey: 'FAB-023|темно-сірий',
      colorKey: 'сірий',
      meters: '5,5',
      usedOn: '2026-11-10',
    };
    const extra = {
      ...issueLineFor(null, fabrics, '2026-11-11'),
      fabricCode: 'FAB-023',
      colorKey: 'сірий',
      meters: '1',
      layer: 'Lining' as const,
    };
    const values = { ...base, products: '4', lines: [first, second, extra] };

    expect(hasItemIssueErrors(validateItemIssue(values, fabrics, 10))).toBe(false);
    const body = itemIssueBody(values, card, fabrics, 'op');
    expect(body).toMatchObject({
      operationId: 'op',
      orderVersion: 3,
      planVersion: 1,
      issuedOn: '2026-11-09',
      issuedQuantity: null,
      usedProducts: 4,
    });
    expect(
      body?.lines.map((x) => [x.color, x.expectedVersion, x.planColorKey, x.layer, x.usedOn]),
    ).toEqual([
      ['Темно-сірий', 'v1', null, 'Upper', '2026-11-09'],
      ['Сірий', 'v2', 'темно-сірий', null, '2026-11-10'],
      ['Сірий', 'v2', null, 'Lining', '2026-11-11'],
    ]);
    expect(issueLinePart(second, card)?.color).toBe('Темно-сірий');
  });

  it('asks for the day of every row', () => {
    const base = createItemIssueValues(card, fabrics, '2026-11-11');
    const values = { ...base, lines: [{ ...base.lines[0]!, meters: '2', usedOn: '' }] };
    const key = values.lines[0]!.key;
    expect(validateItemIssue(values, fabrics, 10).line[key]?.usedOn).toBeTruthy();
  });

  it.each(['', '0', '11', '1,5'])('refuses «%s» products of an item of 10', (products) => {
    const base = createItemIssueValues(card, fabrics, '2026-11-11');
    expect(validateItemIssue({ ...base, products }, fabrics, 10).products).toBeTruthy();
    expect(validateItemIssue({ ...base, products: '10' }, fabrics, 10).products).toBeUndefined();
  });
});
