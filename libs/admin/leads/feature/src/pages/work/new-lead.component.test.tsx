import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import LeadsPage from './leads-page';

const create = vi.hoisted(() => vi.fn());

vi.mock('@admin/leads/data-access', () => ({
  useGetLeadCallResultsQuery: () => ({ data: [], isLoading: false, isError: false }),
  useGetLeadQuery: () => ({ isFetching: false, isError: false }),
  useRecordLeadCallMutation: () => [vi.fn(), { isLoading: false }],
  useConvertLeadMutation: () => [vi.fn(), { isLoading: false }],
  useGetLeadClientMatchesQuery: () => ({ isFetching: false, isError: false }),
  useCreateLeadMutation: () => [create, { isLoading: false }],
  useAssignLeadOwnerMutation: () => [vi.fn(), { isLoading: false }],
  useGetLeadManagersQuery: () => ({ data: [] }),
  useListLeadsQuery: () => ({
    data: { items: [], total: 0, mine: 0, free: 0, all: 0 },
    isFetching: false,
    isError: false,
  }),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

function openForm(canEdit = true) {
  render(
    <MemoryRouter initialEntries={['/crm/leads']}>
      <LeadsPage viewer={{ userId: 5, isAdmin: false, canEdit }} />
    </MemoryRouter>,
  );
  fireEvent.click(screen.getByRole('button', { name: 'Додати ліда' }));
}

const type = (label: RegExp, value: string) =>
  fireEvent.change(screen.getByRole('textbox', { name: label }), { target: { value } });

describe('«Додати ліда»', () => {
  it('needs the company and the phone and starts with «Взяти собі» for a manager', async () => {
    openForm();
    expect(screen.getByRole('checkbox', { name: 'Взяти собі' })).toBeChecked();
    await userEvent.click(screen.getByRole('button', { name: 'Додати' }));
    expect(screen.getByText('Вкажіть назву підприємства.')).toBeVisible();
    expect(screen.getByText('Вкажіть телефон.')).toBeVisible();
    expect(create).not.toHaveBeenCalled();
  });

  it('shows the duplicate message and retries with the same request id, a new one after a change', async () => {
    const duplicate = {
      status: 409,
      code: 'Conflict',
      message: 'Лід «ТОВ Склад» уже є (№ 12).',
      fieldErrors: {},
    };
    create.mockReturnValue({ unwrap: () => Promise.reject(duplicate) });
    openForm();
    type(/Назва/, 'ТОВ Склад');
    type(/Телефон/, '+380 67 000 00 00');
    await userEvent.click(screen.getByRole('button', { name: 'Додати' }));
    expect(await screen.findByText('Лід «ТОВ Склад» уже є (№ 12).')).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Додати' }));
    await waitFor(() => expect(create).toHaveBeenCalledTimes(2));
    type(/Назва/, 'ТОВ Склад 2');
    await userEvent.click(screen.getByRole('button', { name: 'Додати' }));
    await waitFor(() => expect(create).toHaveBeenCalledTimes(3));
    const ids = create.mock.calls.map(([call]) => (call as { requestId: string }).requestId);
    expect(ids[1]).toBe(ids[0]);
    expect(ids[2]).not.toBe(ids[0]);
    expect(create.mock.calls[0][0]).toMatchObject({
      values: { company: 'ТОВ Склад', phone: '+380 67 000 00 00', takeForMe: true },
    });
  });

  it('is hidden without the edit right', () => {
    render(
      <MemoryRouter initialEntries={['/crm/leads']}>
        <LeadsPage viewer={{ userId: 5, isAdmin: false, canEdit: false }} />
      </MemoryRouter>,
    );
    expect(screen.queryByRole('button', { name: 'Додати ліда' })).toBeNull();
  });
});
