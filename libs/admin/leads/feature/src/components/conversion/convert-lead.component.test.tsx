import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useLeadCard } from '../../hooks/leads/use-lead-card';
import { LeadCardDrawer } from '../leads/lead-card-drawer';

import type { LeadClientMatch, LeadClientMatches, LeadDetail } from '@admin/leads/model';

const lead: LeadDetail = {
  id: 1,
  sourceId: 11,
  source: 'Sheet',
  company: 'Альфа',
  category: null,
  region: null,
  industry: null,
  callReason: null,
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
  contacts: null,
  email: null,
  whomToCall: null,
  isConverted: false,
  version: 3,
  categoryDescription: null,
  scale: null,
  signal: null,
  signalDate: null,
  factOrPlan: null,
  signalUrl: null,
  volumeReason: null,
  offer: null,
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
const similar: LeadClientMatch = {
  customerId: 'c1',
  name: 'ТОВ «Альфа»',
  taxCode: '12345678',
  responsibleName: 'Олег',
  active: true,
  isSame: false,
  reasons: ['Phone'],
};
const noMatches: LeadClientMatches = {
  items: [],
  needsResponsible: false,
  phones: ['+380 93 405 94 66'],
  emails: [],
};

const api = vi.hoisted(() => ({
  lead: undefined as unknown,
  matches: undefined as unknown,
  fetching: false,
  convert: vi.fn(),
  matchQuery: vi.fn(),
}));

vi.mock('@admin/leads/data-access', () => ({
  useGetLeadCallResultsQuery: () => ({ data: [], isError: false }),
  useGetLeadQuery: () => ({ data: api.lead, isFetching: false, isError: false }),
  useRecordLeadCallMutation: () => [vi.fn(), { isLoading: false }],
  useConvertLeadMutation: () => [api.convert, { isLoading: false }],
  useGetLeadClientMatchesQuery: (args: unknown, options: { skip: boolean }) => {
    if (!options.skip) api.matchQuery(args);
    return { data: api.matches, isFetching: api.fetching, isError: false, refetch: vi.fn() };
  },
}));

const notify = vi.fn();
const managers = [
  { userId: 5, name: 'Анастасія' },
  { userId: 7, name: 'Олег' },
];

function Card({ canEdit }: { canEdit: boolean }) {
  return (
    <LeadCardDrawer
      card={useLeadCard(1, notify)}
      owner={{ managers, busyId: null, change: vi.fn() }}
      viewer={{ userId: 5, isAdmin: true, canEdit }}
      onClose={vi.fn()}
    />
  );
}

const renderCard = (canEdit = true) =>
  render(
    <MemoryRouter>
      <Card canEdit={canEdit} />
    </MemoryRouter>,
  );

function openWindow() {
  renderCard();
  fireEvent.click(screen.getByRole('button', { name: 'Перетворити на клієнта' }));
  return screen.getByRole('dialog', { name: 'Перетворити на клієнта' });
}
const save = () => fireEvent.click(screen.getByRole('button', { name: 'Перетворити' }));

beforeEach(() => {
  Object.assign(api, { lead, matches: noMatches, fetching: false });
  api.convert.mockReturnValue({ unwrap: () => Promise.resolve(lead) });
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('«Перетворити на клієнта» (LEAD-003)', () => {
  it('makes a new card when nothing matches, with the ЄДРПОУ and the lead version', async () => {
    openWindow();
    expect(screen.getByText(/буде створено нову картку «Альфа»/)).toBeVisible();
    fireEvent.change(screen.getByLabelText('ЄДРПОУ / ІПН'), { target: { value: '12345678' } });
    await waitFor(() =>
      expect(api.matchQuery).toHaveBeenLastCalledWith({ id: 1, taxCode: '12345678' }),
    );
    await waitFor(() => expect(screen.getByRole('button', { name: 'Перетворити' })).toBeEnabled());
    save();
    expect(api.convert).toHaveBeenCalledWith({
      id: 1,
      version: 3,
      conversion: {
        customerId: null,
        taxCode: '12345678',
        responsibleUserId: null,
        confirmNew: false,
      },
      requestId: expect.any(String),
    });
    await waitFor(() => expect(notify).toHaveBeenCalledWith('Альфа: тепер клієнт'));
    expect(screen.getByRole('dialog', { name: 'Альфа' })).toBeVisible();
  });

  it('chooses no match itself and links the card the person chose', () => {
    api.matches = { ...noMatches, items: [similar] };
    openWindow();
    save();
    expect(api.convert).not.toHaveBeenCalled();
    expect(screen.getByText('Оберіть картку клієнта.')).toBeVisible();
    fireEvent.click(screen.getByRole('radio', { name: /ТОВ «Альфа».*Збігається: телефон/ }));
    save();
    expect(api.convert.mock.calls[0]?.[0]).toMatchObject({ conversion: { customerId: 'c1' } });
  });

  it('makes a new card beside a similar one only after «Це інша компанія»', () => {
    api.matches = { ...noMatches, items: [similar] };
    openWindow();
    fireEvent.click(screen.getByRole('radio', { name: 'Створити нову картку' }));
    save();
    expect(api.convert).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Це інша компанія' }));
    save();
    expect(api.convert.mock.calls[0]?.[0]).toMatchObject({
      conversion: { customerId: null, confirmNew: true },
    });
  });

  it('gives no new card for the same company and no card out of use', () => {
    api.matches = { ...noMatches, items: [{ ...similar, isSame: true, active: false }] };
    openWindow();
    expect(screen.getByRole('radio', { name: /Створити нову картку/ })).toBeDisabled();
    expect(screen.getByRole('radio', { name: /^ТОВ «Альфа»/ })).toBeDisabled();
  });

  it('asks for the manager of a lead without one', () => {
    api.matches = { ...noMatches, needsResponsible: true };
    openWindow();
    save();
    expect(screen.getByText('Оберіть відповідального менеджера.')).toBeVisible();
    fireEvent.mouseDown(screen.getByRole('combobox', { name: /Відповідальний менеджер/ }));
    fireEvent.click(screen.getByRole('option', { name: 'Олег' }));
    save();
    expect(api.convert.mock.calls[0]?.[0]).toMatchObject({ conversion: { responsibleUserId: 7 } });
  });

  it('saves nothing while the matches of a new code are being read', () => {
    api.fetching = true;
    openWindow();
    expect(screen.getByRole('button', { name: 'Перетворити' })).toBeDisabled();
  });

  it('shows the refusal and repeats a failed attempt with the same request id', async () => {
    api.convert.mockReturnValueOnce({ unwrap: () => Promise.reject({}) });
    openWindow();
    save();
    expect(await screen.findByText('Не вдалося перетворити ліда на клієнта.')).toBeVisible();
    save();
    await waitFor(() => expect(notify).toHaveBeenCalled());
    const ids = api.convert.mock.calls.map(([x]) => (x as { requestId: string }).requestId);
    expect(ids).toHaveLength(2);
    expect(ids[1]).toBe(ids[0]);
  });
});

describe('the client in the lead card', () => {
  it('links to the client of a converted lead, without a second conversion or another manager', () => {
    api.lead = {
      ...lead,
      stage: 'Client',
      isConverted: true,
      client: {
        customerId: 'c1',
        name: 'ТОВ «Альфа»',
        at: '2026-12-30T10:00:00Z',
        by: managers[0],
      },
    };
    renderCard();
    const card = screen.getByRole('dialog');
    expect(within(card).getByRole('link', { name: 'ТОВ «Альфа»' })).toHaveAttribute(
      'href',
      '/crm/counterparties/clients/c1',
    );
    expect(within(card).queryByRole('button', { name: 'Перетворити на клієнта' })).toBeNull();
    expect(within(card).getByRole('combobox', { name: 'Менеджер' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('says that an old «Перенесено в CRM» has no card and still converts it', () => {
    api.lead = { ...lead, stage: 'Client', lastResultName: 'Перенесено в CRM' };
    renderCard();
    expect(screen.getByText(/«Перенесено в CRM», але картки клієнта немає/)).toBeVisible();
    expect(screen.getByRole('button', { name: 'Перетворити на клієнта' })).toBeEnabled();
  });

  it('has no conversion without the edit right', () => {
    renderCard(false);
    expect(screen.queryByRole('button', { name: 'Перетворити на клієнта' })).toBeNull();
  });
});
