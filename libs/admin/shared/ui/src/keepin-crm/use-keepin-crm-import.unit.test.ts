import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useKeepinCrmImport } from './use-keepin-crm-import';

function setup(start: () => Promise<number>) {
  return renderHook(() =>
    useKeepinCrmImport({
      start,
      pending: false,
      describe: (count) => `Отримано ${count}.`,
      describeError: (error) => (error as { message: string }).message,
    }),
  );
}

describe('useKeepinCrmImport', () => {
  it('starts one import while the first one runs', async () => {
    let finish: (value: number) => void = () => undefined;
    const start = vi.fn(() => new Promise<number>((resolve) => (finish = resolve)));
    const { result } = setup(start);

    let first: Promise<void> = Promise.resolve();
    act(() => {
      first = result.current.run();
      void result.current.run();
    });
    expect(start).toHaveBeenCalledTimes(1);

    finish(3);
    await act(() => first);
    expect(result.current.notice).toEqual({ text: 'Отримано 3.', ok: true });

    start.mockImplementation(() => Promise.resolve(4));
    await act(() => result.current.run());
    expect(start).toHaveBeenCalledTimes(2);
    expect(result.current.notice).toEqual({ text: 'Отримано 4.', ok: true });
  });

  it('shows the failure text and closes the notice', async () => {
    const { result } = setup(() => Promise.reject({ message: 'Імпорт уже йде.' }));

    await act(() => result.current.run());
    expect(result.current.notice).toEqual({ text: 'Імпорт уже йде.', ok: false });

    act(() => result.current.closeNotice());
    expect(result.current.notice).toBeNull();
  });
});
