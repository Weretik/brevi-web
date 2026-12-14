import { describe, expect, it } from 'vitest';

import {
  createItemReturnValues,
  itemReturnBody,
  returnablePairs,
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
  it('chooses the only pair that still holds fabric', () => {
    const values = createItemReturnValues([pair('FAB-1', 6), pair('FAB-2', 0)], '2026-12-14');
    expect(values).toMatchObject({ pairKey: 'FAB-1|сірий', returnedOn: '2026-12-14' });
    expect(returnablePairs([pair('FAB-1', 6), pair('FAB-2', 0)])).toHaveLength(1);
  });

  it('refuses more than the item still holds of the pair', () => {
    const pairs = [pair('FAB-1', 6)];
    const values = { pairKey: 'FAB-1|сірий', meters: '6,5', returnedOn: '2026-12-14', note: '' };
    expect(validateItemReturn(values, pairs).meters).toContain('6');
    expect(itemReturnBody(values, pairs, 'op-1')).toBeNull();
  });

  it('builds the body with the pair colour and the operation id', () => {
    const pairs = [pair('FAB-1', 6)];
    const values = { pairKey: 'FAB-1|сірий', meters: '2,5', returnedOn: '2026-12-14', note: ' ' };
    expect(itemReturnBody(values, pairs, 'op-1')).toEqual({
      operationId: 'op-1',
      fabricCode: 'FAB-1',
      color: 'Сірий',
      meters: 2.5,
      returnedOn: '2026-12-14',
      note: null,
    });
  });

  it('asks for the pair when none is chosen', () => {
    const errors = validateItemReturn(
      { pairKey: '', meters: '1', returnedOn: '2026-12-14', note: '' },
      [pair('FAB-1', 6), pair('FAB-2', 3)],
    );
    expect(errors.pairKey).toBe('Оберіть тканину й колір.');
  });
});
