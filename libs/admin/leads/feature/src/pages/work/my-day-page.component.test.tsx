import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import MyDayPage from './my-day-page';

import type { LeadSummary, MyDay, MyDayTask } from '@admin/leads/model';

const lead = {
  id: 1,
  company: 'L&S Distributions',
  isOverdue: false,
  nextContactAt: null,
  callCount: 0,
  contacts: '+380 93 405 94 66',
} as LeadSummary;

const task = (
  id: number,
  group: MyDayTask['group'],
  extra: Partial<MyDayTask> = {},
): MyDayTask => ({
  id,
  number: `З-${id}`,
  title: `Завдання ${id}`,
  description: null,
  status: 'New',
  group,
  isUrgent: false,
  isOverdue: false,
  dueAt: new Date(Date.now() + 3_600_000).toISOString(),
  authorName: 'Віталій',
  customerPublicId: null,
  customerName: null,
  leadId: null,
  leadCompany: null,
  version: 4,
  ...extra,
});

const day: MyDay = {
  leads: [lead],
  tasks: [task(1, 'FromManager'), task(2, 'Crm', { leadId: 1 }), task(3, 'Own')],
  overdueTasks: [],
  freeLeads: 12,
  overdue: 2,
  callsToday: 3,
  at: new Date().toISOString(),
};

const createTask = vi.hoisted(() => vi.fn());
const changeStatus = vi.hoisted(() => vi.fn());
const dayQuery = vi.hoisted(() => vi.fn());

vi.mock('@admin/leads/data-access', () => ({
  useGetMyDayQuery: dayQuery,
  useCreateMyDayTaskMutation: () => [createTask, { isLoading: false }],
  useGetLeadCallResultsQuery: () => ({ data: [], isLoading: false, isError: false }),
  useGetLeadQuery: () => ({ isFetching: true, isError: false }),
  useRecordLeadCallMutation: () => [vi.fn(), { isLoading: false }],
  useConvertLeadMutation: () => [vi.fn(), { isLoading: false }],
  useGetLeadClientMatchesQuery: () => ({ isFetching: false, isError: false }),
  useAssignLeadOwnerMutation: () => [vi.fn(), { isLoading: false }],
  useGetLeadManagersQuery: () => ({ data: [] }),
}));

vi.mock('@admin/tasks/data-access', () => ({
  useChangeTaskStatusMutation: () => [changeStatus, { isLoading: false }],
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

function renderPage(data: MyDay = day, address = '/crm/my-day') {
  dayQuery.mockReturnValue({ currentData: data, isFetching: false, isError: false });
  return render(
    <MemoryRouter initialEntries={[address]}>
      <MyDayPage
        viewer={{ userId: 5, isAdmin: false, canEdit: true }}
        freeLeadsPath="/crm/leads?scope=free"
      />
    </MemoryRouter>,
  );
}

describe('«Мій день»', () => {
  it('shows the four blocks, the overdue count and the way to free leads', () => {
    renderPage();
    expect(screen.getByRole('heading', { name: 'Мій день' })).toBeVisible();
    expect(screen.getByText('Прострочено 2')).toBeVisible();
    expect(screen.getByRole('link', { name: /Набрати вільних лідів · 12/ })).toHaveAttribute(
      'href',
      '/crm/leads?scope=free',
    );
    const leads = screen.getByRole('region', { name: 'Мої ліди — ще не оброблені' });
    expect(within(leads).getByText('L&S Distributions')).toBeVisible();
    expect(within(leads).getByText(/ще не дзвонили/)).toBeVisible();
    expect(
      within(screen.getByRole('region', { name: 'Завдання від керівника' })).getByText(
        'Завдання 1',
      ),
    ).toBeVisible();
    expect(
      within(screen.getByRole('region', { name: 'CRM: по клієнтах і лідах' })).getByText(
        'Завдання 2',
      ),
    ).toBeVisible();
    expect(
      within(screen.getByRole('region', { name: 'Мої нагадування собі' })).getByText('Завдання 3'),
    ).toBeVisible();
  });

  it('hides «Прострочено» when nothing is late and says plainly when a block is empty', () => {
    renderPage({ ...day, overdue: 0, tasks: [] });
    expect(screen.queryByText(/Прострочено/)).toBeNull();
    expect(screen.getByText('Завдань від керівника немає.')).toBeVisible();
  });

  it('opens the lead card with «Дзвонити»', () => {
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: 'Дзвонити: L&S Distributions' }));
    expect(screen.getByRole('dialog')).toBeVisible();
  });

  it('marks a task done with the status of «Мої завдання»', async () => {
    changeStatus.mockReturnValue({ unwrap: () => Promise.resolve({}) });
    renderPage();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Готово: Завдання 1' }));
    expect(changeStatus).toHaveBeenCalledWith({ id: 1, version: 4, status: 'Done' });
    expect(await screen.findByText('Готово: Завдання 1')).toBeVisible();
  });

  it('adds an own reminder for today', async () => {
    createTask.mockReturnValue({ unwrap: () => Promise.resolve(null) });
    renderPage();
    const own = screen.getByRole('region', { name: 'Мої нагадування собі' });
    await userEvent.click(within(own).getByRole('button', { name: 'Додати' }));
    expect(within(own).getByText('Напишіть, що зробити.')).toBeVisible();
    await userEvent.type(
      within(own).getByRole('textbox', { name: 'Що зробити?' }),
      'Передзвонити бухгалтеру',
    );
    await userEvent.click(within(own).getByRole('button', { name: 'Додати' }));
    await waitFor(() => expect(createTask).toHaveBeenCalledTimes(1));
    expect(createTask.mock.calls[0][0]).toMatchObject({ title: 'Передзвонити бухгалтеру' });
    expect(createTask.mock.calls[0][0].date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('opens the day of the address and another one from the calendar, and returns to today', () => {
    renderPage(day, '/crm/my-day?date=2030-12-28');
    expect(dayQuery).toHaveBeenLastCalledWith('2030-12-28');
    expect(screen.getByText(/Субота, 28 грудня/)).toBeVisible();
    fireEvent.change(screen.getByLabelText('День'), { target: { value: '2030-12-29' } });
    expect(dayQuery).toHaveBeenLastCalledWith('2030-12-29');
    fireEvent.click(screen.getByRole('button', { name: 'Сьогодні' }));
    const now = new Date();
    const pad = (value: number) => String(value).padStart(2, '0');
    expect(dayQuery).toHaveBeenLastCalledWith(
      `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`,
    );
    expect(screen.queryByRole('button', { name: 'Сьогодні' })).toBeNull();
  });

  it('keeps overdue tasks apart and does not count done ones', () => {
    renderPage({
      ...day,
      tasks: [task(1, 'FromManager'), task(4, 'FromManager', { status: 'Done' })],
      overdueTasks: [task(9, 'Crm', { isOverdue: true })],
    });
    const overdue = screen.getByRole('region', { name: 'Прострочені завдання' });
    expect(within(overdue).getByText('Завдання 9')).toBeVisible();
    const given = screen.getByRole('region', { name: 'Завдання від керівника' });
    expect(within(given).getByText('1')).toBeVisible();
    expect(within(given).getByRole('checkbox', { name: 'Готово: Завдання 4' })).toBeChecked();
  });
});
