import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useDealsImport } from './use-deals-import';

const fixture = vi.hoisted(() => ({ importDeals: vi.fn() }));

vi.mock('@admin/deals/data-access', () => ({
  useImportDealsFromKeepinCrmMutation: () => [fixture.importDeals, { isLoading: false }],
}));

const answer = (unwrap: () => Promise<unknown>) => fixture.importDeals.mockReturnValue({ unwrap });

afterEach(() => fixture.importDeals.mockReset());

describe('useDealsImport', () => {
  it('sends one import while the first runs, then shows the result line', async () => {
    let finish: (value: unknown) => void = () => undefined;
    answer(() => new Promise((resolve) => (finish = resolve)));
    const { result } = renderHook(() => useDealsImport());

    let first: Promise<void> = Promise.resolve();
    act(() => {
      first = result.current.run();
      void result.current.run();
    });
    expect(fixture.importDeals).toHaveBeenCalledTimes(1);

    finish({ received: 2, added: 1, updated: 1, unchanged: 0, customerNotFound: 0, skipped: [] });
    await act(() => first);
    expect(result.current.notice).toEqual({
      text: 'Отримано 2: додано 1, оновлено 1, без змін 0, клієнта не знайдено 0.',
      ok: true,
    });
  });

  it.each([409, 503])("shows the server's text on %i", async (status) => {
    const message = 'Імпорт угод уже виконується.';
    answer(() => Promise.reject({ code: 'Server', status, message, fieldErrors: {} }));
    const { result } = renderHook(() => useDealsImport());

    await act(() => result.current.run());
    expect(result.current.notice).toEqual({ text: message, ok: false });
  });
});
