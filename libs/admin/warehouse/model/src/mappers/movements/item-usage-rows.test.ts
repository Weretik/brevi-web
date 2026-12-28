import { describe, expect, it } from 'vitest';

import { itemUsageRows, usageMovementRow } from './item-usage-rows';

import type {
  FabricIssue,
  FabricIssueMovement,
  ItemFabric,
} from '../../entities/issues/item-fabric';

const movement = (id: number, day: string, meters: number, color: string): FabricIssueMovement => ({
  id,
  stockId: id + 100,
  revision: 0,
  operationDate: day,
  fabricCode: 'FAB-023',
  fabricName: 'Грета',
  color,
  meters,
  note: null,
  createdByName: 'Юлія',
  createdAt: `${day}T10:00:00Z`,
  isVoided: false,
  canEdit: true,
});

const issue = (
  id: number,
  isReversed: boolean,
  ...movements: FabricIssueMovement[]
): FabricIssue => ({
  id,
  issuedOn: movements[0]!.operationDate,
  note: null,
  createdByName: 'Юлія',
  createdAt: '2026-12-01T10:00:00Z',
  isReversed,
  reversedAt: null,
  reversedByName: null,
  reverseReason: null,
  issuedQuantity: null,
  usedProducts: 10,
  comparison: [],
  lines: movements.map((x) => ({
    id: x.id,
    purpose: x.color === 'Сірий' ? 'Replacement' : 'Planned',
    planFabricCode: 'FAB-023',
    planColorKey: 'темно-сірий',
    plannedMeters: null,
    stockId: x.stockId,
    fabricCode: x.fabricCode,
    fabricName: x.fabricName,
    color: x.color,
    meters: x.meters,
    coveredMeters: x.meters,
    layer: 'Upper',
    note: null,
    isVoided: false,
    movements: [x],
  })),
});

const card = {
  orderId: 7,
  itemId: 9,
  orderNumber: 10,
  modelName: 'Куртка «Віол»',
  canIssue: true,
  issues: [
    issue(2, false, movement(3, '2026-12-05', 2, 'Сірий')),
    issue(
      1,
      false,
      movement(1, '2026-12-01', 4, 'Темно-сірий'),
      movement(2, '2026-12-03', 1, 'Темно-сірий'),
    ),
    issue(0, true, movement(9, '2026-11-30', 6, 'Темно-сірий')),
  ],
} as unknown as ItemFabric;

describe('itemUsageRows', () => {
  it('lists the movements of active issues, newest day first, with the purpose of their line', () => {
    const rows = itemUsageRows(card);
    expect(rows.map((x) => [x.movement.id, x.purpose])).toEqual([
      [3, 'Replacement'],
      [2, 'Planned'],
      [1, 'Planned'],
    ]);
  });

  it('gives a movement row the item edit and void understand', () => {
    const row = usageMovementRow(itemUsageRows(card)[0]!, card);
    expect(row).toMatchObject({
      id: 3,
      stockId: 103,
      kind: 'Issue',
      operationDate: '2026-12-05',
      delta: -2,
      orderId: 7,
      itemId: 9,
      orderNumber: 10,
      color: 'Сірий',
      revision: 0,
      canEdit: true,
      canReverse: false,
    });
  });
});
