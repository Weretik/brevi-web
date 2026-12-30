import { PageRightsProvider } from '@admin/shared/ui';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import UnsortedLettersPage from './unsorted-letters-page';

import type { MyMailbox, UnsortedLetter } from '@admin/correspondence/model';

const fixture = vi.hoisted(() => ({
  queries: [] as unknown[],
  items: [] as unknown[],
  mailbox: null as unknown,
  attach: vi.fn(),
  hide: vi.fn(),
  giveBack: vi.fn(),
  connect: vi.fn(),
  disconnect: vi.fn(),
}));

vi.mock('@admin/correspondence/data-access', () => {
  const idle = { isLoading: false, error: undefined };
  return {
    useGetUnsortedLettersQuery: (query: unknown) => {
      fixture.queries.push(query);
      return {
        data: { items: fixture.items, page: 1, pageSize: 50, total: fixture.items.length },
        isFetching: false,
        refetch: vi.fn(),
      };
    },
    useGetUnsortedLetterQuery: (id: string) => ({
      data: {
        ...(fixture.items as UnsortedLetter[]).find((x) => x.letter.id === id)?.letter,
        body: 'Текст листа',
        from: [],
        to: [],
        cc: [],
        bcc: [],
        files: [],
        canReturn: false,
      },
    }),
    useAttachLetterMutation: () => [fixture.attach, idle],
    useHideLettersMutation: () => [fixture.hide, idle],
    useReturnLettersMutation: () => [fixture.giveBack, idle],
    useGetMyMailboxQuery: () => ({ data: fixture.mailbox, refetch: vi.fn() }),
    useConnectMyMailboxMutation: () => [fixture.connect, idle],
    useDisconnectMyMailboxMutation: () => [fixture.disconnect, idle],
  };
});
vi.mock('@admin/counterparties/data-access', () => ({
  useListCustomersQuery: (query: { search: string }, { skip }: { skip: boolean }) => ({
    data: skip
      ? undefined
      : { rows: [{ publicId: 'c-9', displayName: `Знайдено ${query.search}` }] },
    isFetching: false,
  }),
}));
vi.mock('@admin/leads/data-access', () => ({
  useListLeadsQuery: (_query: unknown, { skip }: { skip: boolean }) => ({
    data: skip ? undefined : { items: [{ id: 12, company: 'Лід Гамма' }] },
    isFetching: false,
  }),
}));

const working: MyMailbox = {
  configured: true,
  address: 'manager@example.com',
  needsReconnect: false,
  historyReachedAt: '2024-12-30T00:00:00Z',
  historyComplete: true,
  lastRunAt: '2026-12-30T10:00:00Z',
  lastError: null,
};
const item = (id: string, subject: string, cards: UnsortedLetter['cards']): UnsortedLetter => ({
  letter: {
    id,
    sentAt: '2026-12-13T12:30:00Z',
    direction: 'incoming',
    subject,
    snippet: '',
    correspondents: [{ address: 'shared@firma.ua', name: null }],
    managers: ['Олена'],
    hasFiles: false,
    attached: false,
  },
  cards,
});
const done = () => {
  const promise = Promise.resolve({}) as Promise<object> & { unwrap: () => Promise<void> };
  promise.unwrap = () => Promise.resolve();
  return promise;
};

beforeEach(() => {
  fixture.queries = [];
  fixture.mailbox = working;
  fixture.items = [
    item('l1', 'Спільна адреса', [
      { card: { customerId: 'c-1' }, name: 'Альфа' },
      { card: { leadId: 7 }, name: 'Бета' },
    ]),
    item('l2', 'Реклама', []),
  ];
  for (const action of [fixture.attach, fixture.hide, fixture.giveBack, fixture.disconnect])
    action.mockImplementation(done);
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const open = (path = '/crm/unsorted-letters', can = () => true) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <PageRightsProvider can={can}>
        <UnsortedLettersPage />
      </PageRightsProvider>
    </MemoryRouter>,
  );

describe('«Нерозібрані листи»', () => {
  it('says why each letter waits and never picks a card by itself', () => {
    open();
    expect(screen.getByText('Підходить кілька карток: Альфа, Бета')).toBeInTheDocument();
    expect(screen.getByText('Адреси немає в жодній картці')).toBeInTheDocument();
    expect(fixture.attach).not.toHaveBeenCalled();
  });

  it('attaches a letter to the picked card and stays open', async () => {
    open();
    await userEvent.click(screen.getByRole('button', { name: /Спільна адреса/ }));
    const dialog = screen.getByRole('dialog', { name: 'Спільна адреса' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Лід: Бета' }));

    expect(fixture.attach).toHaveBeenCalledWith({ id: 'l1', card: { leadId: 7 } });
    expect(await screen.findByText('Лист прив’язано до картки «Бета».')).toBeInTheDocument();
    expect(within(dialog).queryByText('Прив’язати до картки')).toBeNull();
  });

  it('finds any client for a letter without a card', async () => {
    open();
    await userEvent.click(screen.getByRole('button', { name: /Реклама/ }));
    await userEvent.type(screen.getByRole('combobox', { name: 'Знайти картку' }), 'Дельта');
    await userEvent.click(await screen.findByRole('option', { name: 'Знайдено Дельта' }));
    await userEvent.click(screen.getByRole('button', { name: 'Прив’язати' }));

    expect(fixture.attach).toHaveBeenCalledWith({ id: 'l2', card: { customerId: 'c-9' } });
  });

  it('hides the ticked letters and returns them from «Сховані»', async () => {
    open();
    await userEvent.click(screen.getByRole('checkbox', { name: 'Обрати лист «Реклама»' }));
    await userEvent.click(screen.getByRole('button', { name: 'Сховати' }));
    expect(fixture.hide).toHaveBeenCalledWith(['l2']);

    await userEvent.click(screen.getByRole('button', { name: 'Сховані' }));
    expect(fixture.queries.at(-1)).toMatchObject({ hidden: true, page: 1 });
    await userEvent.click(screen.getByRole('checkbox', { name: 'Обрати лист «Реклама»' }));
    await userEvent.click(screen.getByRole('button', { name: 'Повернути' }));
    expect(fixture.giveBack).toHaveBeenCalledWith(['l2']);
  });

  it('shows no sorting without «Редагувати»', async () => {
    open('/crm/unsorted-letters', () => false);
    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Відключити' })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: /Реклама/ }));
    expect(screen.queryByText('Прив’язати до картки')).toBeNull();
  });

  it('offers to connect the mailbox and shows a refusal', async () => {
    fixture.mailbox = { ...working, address: null, historyComplete: false };
    fixture.connect.mockReturnValue({
      unwrap: () => Promise.reject(new Error('Читання пошти ще не налаштовано на сервері.')),
    });
    open();
    await userEvent.click(screen.getByRole('button', { name: 'Підключити пошту' }));
    expect(
      await screen.findByText('Читання пошти ще не налаштовано на сервері.'),
    ).toBeInTheDocument();
  });

  it('tells what Google answered and asks before disconnecting', async () => {
    open('/crm/unsorted-letters?gmail=error&reason=taken');
    expect(screen.getByText('Цю пошту вже підключив інший користувач.')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Відключити' }));
    expect(fixture.disconnect).not.toHaveBeenCalled();
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Відключити' }),
    );
    expect(fixture.disconnect).toHaveBeenCalledTimes(1);
  });
});
