import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useMediaFolderEditor } from './use-media-folder-editor';

const api = vi.hoisted(() => ({ create: vi.fn(), update: vi.fn() }));
const mutation = vi.hoisted(() => (fn: (arg: unknown) => Promise<unknown>) => () => [
  (arg: unknown) => ({ unwrap: () => fn(arg) }),
  { isLoading: false },
]);
vi.mock('@admin/media/data-access', () => ({
  useCreateMediaFolderMutation: mutation(api.create),
  useUpdateMediaFolderMutation: mutation(api.update),
}));

describe('useMediaFolderEditor', () => {
  it('stays open on the folder it has created, so the next save renames it', async () => {
    const folder = { id: 7, name: 'Куртки', parentId: null };
    api.create.mockResolvedValue(folder);
    api.update.mockResolvedValue({ ...folder, name: 'Зимові куртки' });
    const { result } = renderHook(() => useMediaFolderEditor([], vi.fn()));

    act(() => result.current.create(null));
    act(() => result.current.change({ name: 'Куртки', parentId: null }));
    await act(() => result.current.submit());
    expect(result.current.mode).toEqual({ kind: 'edit', folder });
    expect(result.current.notice?.text).toBe('Папку «Куртки» створено.');

    act(() => result.current.change({ name: 'Зимові куртки', parentId: null }));
    await act(() => result.current.submit());
    expect(api.create).toHaveBeenCalledTimes(1);
    expect(api.update).toHaveBeenCalledWith({
      id: 7,
      draft: { name: 'Зимові куртки', parentId: null },
    });
  });
});
