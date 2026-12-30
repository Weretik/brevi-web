import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CustomerTasks } from './customer-tasks';
import { LeadTasks } from './lead-tasks';

import type { CardTaskAccess, TaskDetail, TaskPerson } from '@admin/tasks/model';

const manager: CardTaskAccess = {
  viewerUserId: 5,
  canSee: true,
  canAdd: true,
  canGive: false,
  canManage: false,
  canComplete: true,
};
const director: CardTaskAccess = { ...manager, viewerUserId: 1, canGive: true, canManage: true };

const task: TaskDetail = {
  id: 1,
  number: 'ЗД-0001',
  title: 'Подзвонити',
  status: 'New',
  lane: 'Active',
  isUrgent: false,
  isOverdue: false,
  dueAt: new Date(2030, 11, 28, 10, 0).toISOString(),
  assignee: { userId: 5, name: 'Олена' },
  customerName: 'Агро',
  leadCompany: null,
  stepsTotal: 0,
  stepsDone: 0,
  completedAt: null,
  updatedAt: '2026-11-04T10:00:00Z',
  version: 3,
  createdAt: '2026-11-04T10:00:00Z',
  isFromKeepinCrm: false,
  description: null,
  author: { userId: 5, name: 'Олена' },
  customerPublicId: 'c-1',
  leadId: null,
  steps: [],
  history: [],
};

const api = vi.hoisted(() => ({
  list: vi.fn(),
  detail: vi.fn(),
  status: vi.fn(),
  createOwn: vi.fn(),
  create: vi.fn(),
  editOwn: vi.fn(),
  edit: vi.fn(),
}));
const mutation = vi.hoisted(() => (fn: unknown) => () => [fn, { isLoading: false }]);

vi.mock('@admin/tasks/data-access', () => ({
  useListTasksQuery: api.list,
  useGetTaskQuery: api.detail,
  useGetTaskAssigneesQuery: () => ({
    data: [
      { userId: 5, name: 'Олена', email: null },
      { userId: 6, name: 'Вадим', email: null },
    ],
  }),
  useChangeTaskStatusMutation: mutation(api.status),
  useCreateOwnTaskMutation: mutation(api.createOwn),
  useCreateTaskMutation: mutation(api.create),
  useEditOwnTaskMutation: mutation(api.editOwn),
  useEditTaskMutation: mutation(api.edit),
}));

function load(detail: TaskDetail = task) {
  api.list.mockReturnValue({ data: { items: [detail], total: 1 }, isFetching: false });
  api.detail.mockImplementation((id: number) => ({ data: id === detail.id ? detail : undefined }));
}

beforeEach(() => {
  for (const save of [api.status, api.createOwn, api.create, api.editOwn, api.edit])
    save.mockReturnValue({ unwrap: () => Promise.resolve({}) });
  load();
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const customerCard = (access: CardTaskAccess) =>
  render(
    <MemoryRouter>
      <div style={{ width: 1400, height: 600 }}>
        <CustomerTasks customerPublicId="c-1" customerName="Агро" access={access} />
      </div>
    </MemoryRouter>,
  );
const leadCard = (
  access: CardTaskAccess,
  owner: TaskPerson | null = { userId: 5, name: 'Олена' },
) =>
  render(
    <MemoryRouter>
      <LeadTasks leadId={7} company="Агро лід" owner={owner} access={access} />
    </MemoryRouter>,
  );
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));

describe('tasks of a client or lead card (правка 74)', () => {
  it('moves an own task to another date and time and keeps the rest', async () => {
    leadCard(manager);
    press('Перенести: ЗД-0001 Подзвонити');
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).queryByLabelText('Коментар')).toBeNull();
    fireEvent.change(within(dialog).getByLabelText(/Дата/), { target: { value: '2030-12-29' } });
    fireEvent.change(within(dialog).getByLabelText(/Час/), { target: { value: '14:30' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Перенести' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(api.editOwn).toHaveBeenCalledTimes(1);
    expect(api.editOwn.mock.calls[0][0]).toMatchObject({
      id: 1,
      customerPublicId: 'c-1',
      values: { version: 3, action: 'call', dueDate: '2030-12-29', dueTime: '14:30' },
    });
  });

  it('closes an open task and offers nothing on a done one', () => {
    const view = leadCard(manager);
    press('Виконано: ЗД-0001 Подзвонити');
    expect(api.status).toHaveBeenCalledWith({ id: 1, version: 3, status: 'Done' });
    view.unmount();
    load({ ...task, status: 'Done' });
    leadCard(manager);
    expect(screen.queryByRole('button', { name: /^Виконано/ })).toBeNull();
    expect(screen.queryByRole('button', { name: /^Перенести/ })).toBeNull();
  });

  it('changes anybody’s task as its manager with «Завдання менеджерам»', async () => {
    leadCard(director);
    press('Редагувати: ЗД-0001 Подзвонити');
    fireEvent.change(screen.getByLabelText(/Що саме/), { target: { value: 'про знижку' } });
    press('Зберегти');
    await waitFor(() => expect(api.edit).toHaveBeenCalledTimes(1));
    expect(api.edit.mock.calls[0][0]).toMatchObject({
      id: 1,
      values: { title: 'Подзвонити: про знижку', assigneeUserId: 5, version: 3 },
    });
    expect(api.editOwn).not.toHaveBeenCalled();
  });

  it('shows a task given by somebody else read-only to a manager', () => {
    load({ ...task, author: { userId: 1, name: 'Директор' } });
    leadCard(manager);
    press('Редагувати: ЗД-0001 Подзвонити');
    expect(screen.getByText(/Це завдання поставив Директор/)).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Зберегти' })).toBeNull();
  });

  it('gives a task from the lead card to the owner of the lead by default', async () => {
    leadCard(director, { userId: 6, name: 'Вадим' });
    press('Поставити завдання');
    expect(screen.getByRole('combobox', { name: /Відповідальний/ })).toHaveTextContent('Вадим');
    press('Додати завдання');
    await waitFor(() => expect(api.create).toHaveBeenCalledTimes(1));
    expect(api.create.mock.calls[0][0]).toMatchObject({
      title: 'Подзвонити',
      assigneeUserId: 6,
      lead: { id: 7, company: 'Агро лід' },
    });
  });

  it('gives an own task to a director who leads the lead without the «Менеджер» role', async () => {
    leadCard(director, { userId: 1, name: 'Юлія' });
    press('Поставити завдання');
    expect(screen.getByRole('combobox', { name: /Відповідальний/ })).toHaveTextContent('Юлія');
    press('Додати завдання');
    await waitFor(() => expect(api.createOwn).toHaveBeenCalledTimes(1));
    expect(api.createOwn.mock.calls[0][0]).toMatchObject({ leadId: 7, customerPublicId: null });
    expect(api.create).not.toHaveBeenCalled();
  });

  it('asks for the manager when the lead is free', () => {
    leadCard(director, null);
    press('Поставити завдання');
    press('Додати завдання');
    expect(screen.getByText('Оберіть менеджера.')).toBeVisible();
    expect(api.create).not.toHaveBeenCalled();
  });

  it('adds an own task of a manager about the lead', async () => {
    leadCard(manager);
    press('Поставити завдання');
    expect(screen.queryByRole('combobox', { name: /Відповідальний/ })).toBeNull();
    press('Додати завдання');
    await waitFor(() => expect(api.createOwn).toHaveBeenCalledTimes(1));
    expect(api.createOwn.mock.calls[0][0]).toMatchObject({ leadId: 7, customerPublicId: null });
  });

  it('adds a task about the client on the client card', async () => {
    customerCard(manager);
    press('Додати завдання');
    fireEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Додати завдання' }),
    );
    await waitFor(() => expect(api.createOwn).toHaveBeenCalledTimes(1));
    expect(api.createOwn.mock.calls[0][0]).toMatchObject({ leadId: null, customerPublicId: 'c-1' });
  });
});
