import { PageRightsProvider } from '@admin/shared/ui';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import ManagerTasksPage from './manager-tasks-page';

import type { PageAction } from '@admin/shared/ui';
import type { TaskSummary, TasksImportResult } from '@admin/tasks/model';

const fixture = vi.hoisted(() => ({
  items: [] as unknown[],
  importTasks: vi.fn(),
  importing: false,
}));
const idle = vi.hoisted(() => () => [vi.fn(), { isLoading: false }]);

vi.mock('@admin/tasks/data-access', () => ({
  useListTasksQuery: () => ({
    data: { items: fixture.items, total: fixture.items.length },
    isFetching: false,
    isError: false,
    refetch: vi.fn(),
  }),
  useGetTaskOverviewQuery: () => ({ data: undefined, isFetching: false, refetch: vi.fn() }),
  useGetTaskAssigneesQuery: () => ({ data: [] }),
  useGetTaskQuery: () => ({ data: undefined, isFetching: false, isError: false }),
  useCreateTaskMutation: idle,
  useEditTaskMutation: idle,
  useChangeTaskStatusMutation: idle,
  useMarkTaskStepMutation: idle,
  useDeleteTaskMutation: idle,
  useImportTasksFromKeepinCrmMutation: () => [
    fixture.importTasks,
    { isLoading: fixture.importing },
  ],
}));

vi.mock('@admin/leads/data-access', () => ({
  useListLeadsQuery: () => ({ data: undefined }),
}));

vi.mock('@admin/counterparties/data-access', () => ({
  useListCustomersQuery: () => ({ data: undefined }),
}));

const imported: TaskSummary = {
  id: 7,
  number: 'ЗД-0007',
  title: 'Зателефонувати клієнту',
  status: 'New',
  lane: 'Active',
  isUrgent: false,
  isOverdue: false,
  dueAt: '2030-01-01T10:00:00Z',
  assignee: { userId: 5, name: 'Олена' },
  customerName: 'ТОВ Вектум',
  leadCompany: null,
  stepsTotal: 0,
  stepsDone: 0,
  completedAt: null,
  updatedAt: '2026-12-09T10:00:00Z',
  version: 1,
  createdAt: '2026-12-09T10:00:00Z',
  isFromKeepinCrm: true,
};

const result: TasksImportResult = {
  received: 10,
  added: 4,
  updated: 2,
  unchanged: 1,
  changedInBrevi: 1,
  oldCompletedSkipped: 2,
  assigneeNotFound: 3,
  linkedToCustomer: 5,
  linkedToLead: 1,
  skipped: [],
};

function renderPage(allowed: readonly PageAction[] = ['create', 'edit', 'delete']) {
  return render(
    <PageRightsProvider can={(action) => allowed.includes(action)}>
      <ManagerTasksPage viewer={{ userId: 1, isAdmin: true }} />
    </PageRightsProvider>,
  );
}

const importButton = () => screen.queryByRole('button', { name: /Оновити з KeepinCRM/ });

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  Object.assign(fixture, { items: [], importing: false });
});

describe('«Оновити з KeepinCRM» on «Завдання менеджерам»', () => {
  it('is offered only with «Редагувати»', () => {
    renderPage(['create']);
    expect(importButton()).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Нове завдання' })).toBeInTheDocument();

    cleanup();
    renderPage();
    expect(importButton()).toBeInTheDocument();
  });

  it('imports once while pending and shows every count', async () => {
    let finish: (value: unknown) => void = () => undefined;
    fixture.importTasks.mockReturnValue({
      unwrap: () => new Promise((resolve) => (finish = resolve)),
    });
    renderPage();

    await userEvent.click(importButton()!);
    await userEvent.click(importButton()!);
    expect(fixture.importTasks).toHaveBeenCalledTimes(1);

    finish(result);
    expect(
      await screen.findByText(
        'Отримано 10: додано 4, оновлено 2, без змін 1, змінені в Brevi 1, ' +
          'старі виконані пропущено 2, виконавця не знайдено 3, ' +
          "прив'язано до клієнтів 5, до лідів 1.",
      ),
    ).toBeInTheDocument();
  });

  it('locks the button while the import runs', () => {
    fixture.importing = true;
    renderPage();
    expect(screen.getByRole('button', { name: /Оновлення…/ })).toBeDisabled();
  });

  it("shows the server's text when another import runs or KeepinCRM fails", async () => {
    const message = 'KeepinCRM недоступний: HTTP 500. Дані в Brevi не змінено.';
    fixture.importTasks.mockReturnValue({
      unwrap: () => Promise.reject({ code: 'Server', status: 503, message, fieldErrors: {} }),
    });
    renderPage();

    await userEvent.click(importButton()!);
    expect(await screen.findByText(message)).toBeInTheDocument();
  });

  it('marks imported tasks in the table', async () => {
    fixture.items = [imported];
    renderPage();
    expect(await screen.findByText('KeepinCRM')).toBeInTheDocument();
  });
});
