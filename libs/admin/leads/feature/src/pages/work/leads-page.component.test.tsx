import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import LeadsPage from './leads-page';

import type { LeadDetail, LeadSummary, LeadViewer } from '@admin/leads/model';

const summary: LeadSummary = {
  id: 1,
  sourceId: 11,
  source: 'Sheet',
  company: 'L&S Distributions',
  category: 'A',
  region: 'Львівська обл.',
  industry: 'Склад',
  callReason: 'Новий склад',
  stage: 'InWork',
  owner: { userId: 5, name: 'Анастасія' },
  lastResultName: null,
  lastOutcome: null,
  lastComment: null,
  lastCallAt: null,
  nextContactAt: null,
  isOverdue: false,
  callCount: 0,
  addedOn: null,
  inSheet: true,
  contacts: '+380 93 405 94 66',
  email: null,
  whomToCall: null,
  isConverted: false,
  version: 3,
};

const detail: LeadDetail = {
  ...summary,
  categoryDescription: null,
  scale: null,
  signal: 'Відкривають новий склад',
  signalDate: null,
  factOrPlan: null,
  signalUrl: null,
  volumeReason: null,
  offer: 'Жилети',
  website: null,
  tenderCheck: null,
  reliability: null,
  sheetNotes: null,
  note: null,
  takenAt: null,
  openTaskId: null,
  client: null,
  calls: [],
};

const record = vi.hoisted(() => vi.fn());
const create = vi.hoisted(() => vi.fn());
const assign = vi.hoisted(() => vi.fn());
const listQuery = vi.hoisted(() => vi.fn());

vi.mock('@admin/leads/data-access', () => ({
  useGetLeadCallResultsQuery: () => ({
    data: [
      { id: 9, name: 'Відмова', outcome: 'Closed', retryDays: null, isActive: true, position: 0 },
    ],
    isLoading: false,
    isError: false,
  }),
  useGetLeadQuery: (_id: number, { skip }: { skip: boolean }) =>
    skip
      ? { isFetching: false, isError: false }
      : { data: detail, isFetching: false, isError: false },
  useRecordLeadCallMutation: () => [record, { isLoading: false }],
  useCreateLeadMutation: () => [create, { isLoading: false }],
  useAssignLeadOwnerMutation: () => [assign, { isLoading: false }],
  useGetLeadManagersQuery: () => ({
    data: [
      { userId: 5, name: 'Анастасія' },
      { userId: 7, name: 'Олег' },
    ],
  }),
  useListLeadsQuery: listQuery,
  useConvertLeadMutation: () => [vi.fn(), { isLoading: false }],
  useGetLeadClientMatchesQuery: () => ({ isFetching: false, isError: false }),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const manager: LeadViewer = { userId: 5, isAdmin: false, canEdit: true };

function renderPage(path = '/crm/leads', viewer = manager) {
  listQuery.mockReturnValue({
    data: { items: [{ ...summary, owner: null }], total: 1, mine: 1, free: 4, all: 5 },
    isFetching: false,
    isError: false,
  });
  return render(
    <MemoryRouter initialEntries={[path]}>
      <LeadsPage viewer={viewer} />
    </MemoryRouter>,
  );
}

describe('«Ліди»', () => {
  it('is one table without tabs; a manager starts on free leads, `?scope=` and the source narrow it', () => {
    renderPage();
    expect(screen.getByRole('heading', { name: 'Ліди' })).toBeVisible();
    expect(screen.queryByRole('tab')).toBeNull();
    expect(listQuery).toHaveBeenLastCalledWith(
      expect.objectContaining({ scope: 'Free', source: null, page: 1 }),
    );
    expect(screen.getByRole('button', { name: 'Вільні 4' })).toBeVisible();

    fireEvent.click(screen.getByRole('button', { name: 'Мої 1' }));
    expect(listQuery).toHaveBeenLastCalledWith(expect.objectContaining({ scope: 'Mine' }));

    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Джерело' }));
    fireEvent.click(screen.getByRole('option', { name: 'KeepinCRM' }));
    expect(listQuery).toHaveBeenLastCalledWith(expect.objectContaining({ source: 'KeepinCrm' }));
  });

  it('opens all leads from `?scope=all`', () => {
    renderPage('/crm/leads?scope=all');
    expect(listQuery).toHaveBeenLastCalledWith(expect.objectContaining({ scope: 'All' }));
  });

  it('takes a free lead with the «Менеджер» select and the lead version', async () => {
    assign.mockReturnValue({ unwrap: () => Promise.resolve(detail) });
    renderPage();
    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Менеджер: L&S Distributions' }));
    fireEvent.click(screen.getByRole('option', { name: 'Анастасія' }));
    expect(assign).toHaveBeenCalledWith({ id: 1, ownerUserId: 5, version: 3 });
    expect(await screen.findByText('L&S Distributions: веде Анастасія')).toBeVisible();
  });

  it('shows the server’s words when the owner change is refused', async () => {
    const refusal = {
      status: 403,
      code: 'Forbidden',
      message: 'Лід уже взяв інший менеджер.',
      fieldErrors: {},
    };
    assign.mockReturnValue({ unwrap: () => Promise.reject(refusal) });
    renderPage();
    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Менеджер: L&S Distributions' }));
    fireEvent.click(screen.getByRole('option', { name: 'Анастасія' }));
    expect(await screen.findByText('Лід уже взяв інший менеджер.')).toBeVisible();
  });

  it('opens the lead card from `?lead=` with the phone and the call form', async () => {
    record.mockReturnValue({ unwrap: () => Promise.resolve(detail) });
    renderPage('/crm/leads?lead=1');
    const card = screen.getByRole('dialog');
    expect(within(card).getByRole('link', { name: '+380 93 405 94 66' })).toHaveAttribute(
      'href',
      'tel:+380934059466',
    );
    fireEvent.click(within(card).getByRole('button', { name: /Відмова/ }));
    fireEvent.click(within(card).getByRole('button', { name: 'Зберегти' }));
    expect(record).toHaveBeenCalledWith({
      id: 1,
      version: 3,
      values: { resultId: 9, nextContactAt: '', comment: '' },
      requestId: expect.any(String),
    });
    expect(await screen.findByText('Збережено: L&S Distributions')).toBeVisible();
  });

  it('repeats a failed call save with the same request id', async () => {
    record
      .mockReturnValueOnce({ unwrap: () => Promise.reject(new Error('Мережа')) })
      .mockReturnValue({ unwrap: () => Promise.resolve(detail) });
    renderPage('/crm/leads?lead=1');
    fireEvent.click(screen.getByRole('button', { name: /Відмова/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Зберегти' }));
    await waitFor(() => expect(record).toHaveBeenCalledTimes(1));
    fireEvent.click(await screen.findByRole('button', { name: 'Зберегти' }));
    await waitFor(() => expect(record).toHaveBeenCalledTimes(2));
    const [first, second] = record.mock.calls.map(
      ([call]) => (call as { requestId: string }).requestId,
    );
    expect(second).toBe(first);
  });
});
