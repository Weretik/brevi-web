import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { CustomerCalls } from './customer-calls';

const fixture = vi.hoisted(() => ({
  queries: [] as unknown[],
  options: [] as unknown[],
  page: {
    items: [] as unknown[],
    page: 1,
    pageSize: 20,
    total: 0,
    connected: true,
    hasPhones: true,
  },
  getRecording: vi.fn(),
  recording: { data: undefined as string | undefined, isLoading: false, isError: false },
}));

vi.mock('@admin/telephony/data-access', () => ({
  useGetCustomerCallsQuery: (query: unknown, options: unknown) => {
    fixture.queries.push(query);
    fixture.options.push(options);
    return { data: fixture.page, isFetching: false, isError: false, refetch: vi.fn() };
  },
  useGetCallRecordingMutation: () => [fixture.getRecording, fixture.recording],
}));

const answered = {
  id: 'call-1',
  startedAt: '2026-12-13T12:30:00Z',
  direction: 'incoming',
  missed: false,
  outcome: 'answered',
  externalNumber: '0504698675',
  internalNumber: '901',
  managerName: 'Олена Коваль',
  waitSeconds: 4,
  talkSeconds: 125,
  hasRecording: true,
};

afterEach(() => {
  cleanup();
  fixture.queries = [];
  fixture.options = [];
  fixture.page = { ...fixture.page, items: [], total: 0, connected: true, hasPhones: true };
  fixture.getRecording.mockReset();
});

describe('CustomerCalls', () => {
  it('shows the calls of the client and polls for new ones', () => {
    fixture.page = { ...fixture.page, items: [answered], total: 1 };
    render(<CustomerCalls customerPublicId="c-1" />);

    expect(screen.getByText('13.12.2026, 14:30')).toBeInTheDocument();
    expect(screen.getByText('Вхідний')).toBeInTheDocument();
    expect(screen.getByText('Олена Коваль')).toBeInTheDocument();
    expect(screen.getByText('Розмова 2:05')).toBeInTheDocument();
    expect(fixture.queries[0]).toEqual({ customerId: 'c-1', kind: 'all', page: 1, pageSize: 20 });
    expect(fixture.options[0]).toMatchObject({ pollingInterval: 20_000 });
  });

  it('filters missed calls from the first page', async () => {
    render(<CustomerCalls customerPublicId="c-1" />);

    await userEvent.click(screen.getByRole('button', { name: 'Пропущені' }));

    expect(fixture.queries.at(-1)).toMatchObject({ kind: 'missed', page: 1 });
  });

  it('asks for a fresh recording link on «Слухати»', async () => {
    fixture.page = { ...fixture.page, items: [answered], total: 1 };
    render(<CustomerCalls customerPublicId="c-1" />);

    await userEvent.click(screen.getByRole('button', { name: 'Слухати' }));

    expect(fixture.getRecording).toHaveBeenCalledWith('call-1');
  });

  it('explains why the list is empty', () => {
    fixture.page = { ...fixture.page, connected: false };
    render(<CustomerCalls customerPublicId="c-1" />);

    expect(screen.getByText('Binotel ще не підключено, тому дзвінків немає.')).toBeInTheDocument();
  });
});
