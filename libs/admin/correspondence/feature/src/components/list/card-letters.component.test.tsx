import { PageRightsProvider } from '@admin/shared/ui';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { CardLetters } from './card-letters';

import type { CardLettersPage, LetterDetail, LetterSummary } from '@admin/correspondence/model';

const fixture = vi.hoisted(() => ({
  queries: [] as unknown[],
  page: null as unknown,
  letter: null as unknown,
  giveBack: vi.fn(),
  fetchFile: vi.fn(),
  saveFile: vi.fn(),
}));

vi.mock('@admin/correspondence/data-access', async () => {
  const { useState } = await import('react');
  return {
    useGetCardLettersQuery: (query: unknown) => {
      fixture.queries.push(query);
      return { data: fixture.page, isFetching: false, isError: false, refetch: vi.fn() };
    },
    useGetCardLetterQuery: () => ({ data: fixture.letter }),
    useReturnLettersMutation: () => {
      const [isSuccess, setSuccess] = useState(false);
      const run = async (ids: string[]) => {
        fixture.giveBack(ids);
        setSuccess(true);
        return {};
      };
      return [run, { isLoading: false, isError: false, isSuccess }];
    },
    fetchLetterFile: fixture.fetchFile,
    saveLetterFile: fixture.saveFile,
  };
});

const letter: LetterSummary = {
  id: 'l1',
  sentAt: '2026-12-13T12:30:00Z',
  direction: 'incoming',
  subject: 'Замовлення курток',
  snippet: 'Добрий день, потрібно 50 курток',
  correspondents: [{ address: 'buyer@firma.ua', name: 'Марія' }],
  managers: ['Олена Коваль'],
  hasFiles: true,
  attached: true,
};
const detail: LetterDetail = {
  id: 'l1',
  sentAt: letter.sentAt,
  direction: 'incoming',
  subject: letter.subject,
  body: 'Добрий день,\nпотрібно 50 курток',
  from: letter.correspondents,
  to: [{ address: 'manager@example.com', name: null }],
  cc: [],
  bcc: [],
  files: [{ partId: '2', fileName: 'ТЗ.pdf', size: 2048, inline: false }],
  managers: letter.managers,
  canReturn: true,
};
const page = (patch: Partial<CardLettersPage>): CardLettersPage => ({
  items: [],
  page: 1,
  pageSize: 20,
  total: 0,
  hasAddresses: true,
  connected: true,
  ...patch,
});

afterEach(() => {
  cleanup();
  fixture.queries = [];
  vi.clearAllMocks();
});

async function openLetter() {
  await userEvent.click(screen.getByRole('button', { name: /Замовлення курток/ }));
  return screen.getByRole('dialog', { name: 'Замовлення курток' });
}

describe('CardLetters', () => {
  it('shows when, received or sent, with whom and the subject', () => {
    fixture.page = page({ items: [letter], total: 1 });
    render(<CardLetters card={{ customerId: 'c-1' }} />);

    expect(screen.getByText('13.12.2026, 14:30')).toBeInTheDocument();
    expect(screen.getByText('Отримано · Олена Коваль')).toBeInTheDocument();
    expect(screen.getByText('Марія <buyer@firma.ua>')).toBeInTheDocument();
    expect(screen.getByText('Прив’язано вручну')).toBeInTheDocument();
    expect(fixture.queries[0]).toEqual({
      card: { customerId: 'c-1' },
      kind: 'all',
      page: 1,
      pageSize: 20,
    });
  });

  it('filters sent letters of a lead and turns pages', async () => {
    fixture.page = page({ items: [letter], total: 45 });
    render(<CardLetters card={{ leadId: 7 }} />);

    await userEvent.click(screen.getByRole('button', { name: /page 3/i }));
    expect(fixture.queries.at(-1)).toMatchObject({ card: { leadId: 7 }, page: 3 });
    await userEvent.click(screen.getByRole('button', { name: 'Надіслані' }));
    expect(fixture.queries.at(-1)).toMatchObject({ kind: 'outgoing', page: 1 });
  });

  it('explains why the list is empty', () => {
    fixture.page = page({ hasAddresses: false });
    render(<CardLetters card={{ customerId: 'c-1' }} />);
    expect(screen.getByText('У картці немає e-mail, тому листи не знайти.')).toBeInTheDocument();
  });

  it('opens a letter with its text and saves a file', async () => {
    fixture.page = page({ items: [letter], total: 1 });
    fixture.letter = detail;
    const blob = new Blob(['pdf']);
    fixture.fetchFile.mockResolvedValue(blob);
    render(<CardLetters card={{ customerId: 'c-1' }} />);
    const dialog = await openLetter();

    expect(within(dialog).getByText(/потрібно 50 курток/)).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole('button', { name: /ТЗ\.pdf/ }));
    expect(fixture.fetchFile).toHaveBeenCalledWith('l1', '2', { customerId: 'c-1' });
    await waitFor(() => expect(fixture.saveFile).toHaveBeenCalledWith(blob, 'ТЗ.pdf'));
  });

  it('shows the server’s words when a file cannot be opened', async () => {
    fixture.page = page({ items: [letter], total: 1 });
    fixture.letter = detail;
    fixture.fetchFile.mockRejectedValue(new Error('Цього листа вже немає в Gmail.'));
    render(<CardLetters card={{ customerId: 'c-1' }} />);
    const dialog = await openLetter();

    await userEvent.click(within(dialog).getByRole('button', { name: /ТЗ\.pdf/ }));
    expect(await within(dialog).findByText('Цього листа вже немає в Gmail.')).toBeInTheDocument();
  });

  it('returns a letter attached by mistake once and stays open', async () => {
    fixture.page = page({ items: [letter], total: 1 });
    fixture.letter = detail;
    render(<CardLetters card={{ customerId: 'c-1' }} />);
    const dialog = await openLetter();

    await userEvent.click(within(dialog).getByRole('button', { name: 'Повернути в нерозібрані' }));
    expect(fixture.giveBack).toHaveBeenCalledWith(['l1']);
    expect(await screen.findByText('Лист повернуто в «Нерозібрані листи».')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Повернути в нерозібрані' })).toBeNull();
  });

  it('hides «Повернути» without the right to sort', async () => {
    fixture.page = page({ items: [letter], total: 1 });
    fixture.letter = detail;
    render(
      <PageRightsProvider can={() => false}>
        <CardLetters card={{ customerId: 'c-1' }} />
      </PageRightsProvider>,
    );
    await openLetter();
    expect(screen.queryByRole('button', { name: 'Повернути в нерозібрані' })).toBeNull();
  });
});
