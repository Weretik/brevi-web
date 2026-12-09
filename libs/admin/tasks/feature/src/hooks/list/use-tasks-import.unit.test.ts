import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useTasksImport } from './use-tasks-import';

const fixture = vi.hoisted(() => ({ importTasks: vi.fn() }));

vi.mock('@admin/tasks/data-access', () => ({
  useImportTasksFromKeepinCrmMutation: () => [fixture.importTasks, { isLoading: false }],
}));

const answer = (unwrap: () => Promise<unknown>) => fixture.importTasks.mockReturnValue({ unwrap });

const result = {
  received: 3,
  added: 1,
  updated: 1,
  unchanged: 1,
  changedInBrevi: 0,
  oldCompletedSkipped: 0,
  assigneeNotFound: 0,
  linkedToCustomer: 2,
  linkedToLead: 1,
  skipped: [],
};

afterEach(() => fixture.importTasks.mockReset());

describe('useTasksImport', () => {
  it('sends one import while the first runs, then shows the result line', async () => {
    let finish: (value: unknown) => void = () => undefined;
    answer(() => new Promise((resolve) => (finish = resolve)));
    const hook = renderHook(() => useTasksImport());

    let first: Promise<void> = Promise.resolve();
    act(() => {
      first = hook.result.current.run();
      void hook.result.current.run();
    });
    expect(fixture.importTasks).toHaveBeenCalledTimes(1);

    finish(result);
    await act(() => first);
    expect(hook.result.current.notice?.ok).toBe(true);
    expect(hook.result.current.notice?.text).toContain("прив'язано до клієнтів 2, до лідів 1.");
  });

  it.each([409, 503])("shows the server's text on %i", async (status) => {
    const message = 'KeepinCRM недоступний. Дані в Brevi не змінено.';
    answer(() => Promise.reject({ code: 'Server', status, message, fieldErrors: {} }));
    const hook = renderHook(() => useTasksImport());

    await act(() => hook.result.current.run());
    expect(hook.result.current.notice).toEqual({ text: message, ok: false });
  });
});
