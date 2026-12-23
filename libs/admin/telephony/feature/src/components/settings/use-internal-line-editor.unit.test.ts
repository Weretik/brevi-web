import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useInternalLineEditor } from './use-internal-line-editor';

const api = vi.hoisted(() => ({ create: vi.fn(), update: vi.fn(), remove: vi.fn() }));
const mutation = vi.hoisted(() => (fn: (arg: unknown) => Promise<unknown>) => () => [
  (arg: unknown) => ({ unwrap: () => fn(arg) }),
  { isLoading: false },
]);
vi.mock('@admin/telephony/data-access', () => ({
  useCreateInternalLineMutation: mutation(api.create),
  useUpdateInternalLineMutation: mutation(api.update),
  useDeleteInternalLineMutation: mutation(api.remove),
}));

describe('useInternalLineEditor', () => {
  it('stays open after adding a number, changes it on the next save and closes only on delete', async () => {
    api.create.mockResolvedValue('line-1');
    api.update.mockResolvedValue(undefined);
    api.remove.mockResolvedValue(undefined);
    const done = vi.fn();
    const target = { number: '901' };
    const { result } = renderHook(() => useInternalLineEditor(target, done));

    act(() => result.current.change({ staffUserId: 5 }));
    await act(() => result.current.save());
    expect(result.current.notice?.text).toBe('Внутрішній номер збережено.');

    await act(() => result.current.save());
    expect(api.create).toHaveBeenCalledTimes(1);
    expect(api.update).toHaveBeenCalledWith({ id: 'line-1', staffUserId: 5 });
    expect(done).not.toHaveBeenCalled();

    await act(() => result.current.deleteLine());
    expect(done).toHaveBeenCalledTimes(1);
  });
});
