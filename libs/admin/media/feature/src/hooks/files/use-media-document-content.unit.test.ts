import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useMediaDocumentContent } from './use-media-document-content';

const content = vi.hoisted(() => vi.fn());

vi.mock('@admin/media/data-access', () => ({ fetchMediaFileContent: content }));

afterEach(() => content.mockReset());

describe('useMediaDocumentContent (CAT-020 D-01)', () => {
  it('shows the PDF as an object URL and revokes it on close', async () => {
    URL.createObjectURL = vi.fn(() => 'blob:pdf');
    URL.revokeObjectURL = vi.fn();
    content.mockResolvedValue(new Blob(['%PDF-']));
    const { result, unmount } = renderHook(() => useMediaDocumentContent(77, 'a.pdf'));

    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.url).toBe('blob:pdf'));
    unmount();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:pdf');
  });

  it('says plainly when the user may not read the file', async () => {
    content.mockRejectedValue({ code: 'Forbidden', status: 403, message: 'x', fieldErrors: {} });
    const { result } = renderHook(() => useMediaDocumentContent(77, 'a.pdf'));
    await waitFor(() => expect(result.current.error).toBe('Немає доступу до файлу.'));
  });
});
