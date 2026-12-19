import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useProductionOrderPrint } from './use-production-order-print';

describe('useProductionOrderPrint', () => {
  it('opens on the whole order, then prints one model or switches the passport', () => {
    const { result } = renderHook(() => useProductionOrderPrint());
    act(() => result.current.print('plain'));
    expect(result.current.open).toBe(true);
    expect(result.current.itemId).toBeNull();

    act(() => result.current.chooseItem(7));
    act(() => result.current.chooseMode('passport'));
    expect(result.current.itemId).toBe(7);
    expect(result.current.mode).toBe('passport');

    act(() => result.current.print('plain'));
    expect(result.current.itemId).toBeNull();
    expect(result.current.mode).toBe('plain');
  });
});
