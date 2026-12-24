import { describe, expect, it } from 'vitest';

import {
  createItemReturnValues,
  itemReturnBody,
  returnablePairs,
  returnedMeters,
  validateItemReturn,
} from './item-return-form';

import type { ItemFabricPair } from '../../entities/issues/item-fabric-return';

const pair = (fabricCode: string, consumed: number): ItemFabricPair => ({
  fabricCode,
  colorKey: 'сірий',
  color: 'Сірий',
  issued: consumed + 1,
  returned: 1,
  consumed,
});

describe('item return form', () => {
  const values = { pairKey: 'FAB-1|сірий', used: '29', returnedOn: '2026-12-14', note: ' ' };

  it('chooses the only pair still written off and offers nothing of it back by itself', () => {
    const pairs = [pair('FAB-1', 24.69), pair('FAB-2', 0)];
    const fresh = createItemReturnValues(pairs, '2026-12-14');
    expect(fresh).toMatchObject({
      pairKey: 'FAB-1|сірий',
      used: '24,69',
      returnedOn: '2026-12-14',
    });
    expect(returnablePairs(pairs)).toHaveLength(1);
    expect(returnedMeters(fresh, pairs)).toBe(0);
    expect(validateItemReturn(fresh, pairs).used).toBe(
      'Усе списане використано: повертати нічого.',
    );
    expect(itemReturnBody(fresh, pairs, 'op-1')).toBeNull();
  });

  it('returns written off minus used: 30 written off, 29 used, 1 back', () => {
    expect(itemReturnBody(values, [pair('FAB-1', 30)], 'op-1')).toEqual({
      operationId: 'op-1',
      fabricCode: 'FAB-1',
      color: 'Сірий',
      meters: 1,
      returnedOn: '2026-12-14',
      note: null,
    });
  });

  it('refuses more used than was written off', () => {
    const pairs = [pair('FAB-1', 6)];
    expect(validateItemReturn({ ...values, used: '6,5' }, pairs).used).toContain('6');
    expect(returnedMeters({ ...values, used: '6,5' }, pairs)).toBeNull();
    expect(itemReturnBody({ ...values, used: '6,5' }, pairs, 'op-1')).toBeNull();
  });

  it('lets the whole pair back when nothing was used', () => {
    expect(itemReturnBody({ ...values, used: '0' }, [pair('FAB-1', 6)], 'op')?.meters).toBe(6);
  });

  it('asks for the pair when none is chosen', () => {
    const errors = validateItemReturn({ ...values, pairKey: '' }, [
      pair('FAB-1', 6),
      pair('FAB-2', 3),
    ]);
    expect(errors.pairKey).toBe('Оберіть тканину й колір.');
  });
});
