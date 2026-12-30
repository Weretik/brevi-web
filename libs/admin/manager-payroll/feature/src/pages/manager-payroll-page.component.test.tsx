import { PageRightsProvider } from '@admin/shared/ui';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import ManagerPayrollPage from './manager-payroll-page';

import type { ManagerSalary, PayrollMonth } from '@admin/manager-payroll/model';

const api = vi.hoisted(() => ({
  month: null as unknown,
  months: [] as string[],
  setDays: vi.fn(),
  setRates: vi.fn(),
  pay: vi.fn(),
  cancel: vi.fn(),
}));

vi.mock('@admin/manager-payroll/data-access', () => ({
  useGetManagerPayrollMonthQuery: (month: string) => {
    api.months.push(month);
    return { currentData: api.month, isFetching: false, isError: false, refetch: vi.fn() };
  },
  useGetManagerPayrollRatesQuery: () => ({
    data: [{ fromMonth: '2026-10', commissionPercent: 4, fixedAmount: 2000 }],
    isError: false,
  }),
  useGetManagerPayoutOptionsQuery: () => ({
    data: {
      earliestDate: '2026-10-01',
      accounts: [{ id: 'a-1', name: 'Каса', openingDate: '2026-10-01' }],
      categories: [
        { id: 'c-1', name: 'Зарплата', parentName: 'Персонал' },
        { id: 'c-2', name: 'Оренда', parentName: null },
      ],
    },
    isFetching: false,
    isError: false,
  }),
  useSetManagerPayrollDaysMutation: () => [api.setDays, { isLoading: false }],
  useSetManagerPayrollRatesMutation: () => [api.setRates, { isLoading: false }],
  useCreateManagerPayoutMutation: () => [api.pay, { isLoading: false }],
  useCancelManagerPayoutMutation: () => [api.cancel, { isLoading: false }],
}));

const nastia: ManagerSalary = {
  userId: 5,
  name: 'Настя',
  workDays: 20,
  workedDays: 20,
  commissionPercent: 4,
  fixedAmount: 2000,
  salesTotal: 100_000,
  retroBonusTotal: 10_000,
  base: 90_000,
  commission: 3600,
  fixedPart: 2000,
  accrued: 5600,
  payout: null,
  deals: [
    {
      dealId: 'd-1',
      title: 'Куртки',
      customerName: 'ТОВ «Мрія»',
      openedOn: '2026-11-03',
      prepaidOn: '2026-11-03',
      total: 100_000,
      retroBonus: 10_000,
      base: 90_000,
      accrual: 3600,
    },
  ],
};
const vadym: ManagerSalary = {
  ...nastia,
  userId: 7,
  name: 'Вадим',
  retroBonusTotal: 0,
  deals: [],
  payout: {
    id: 'p-1',
    paidOn: '2026-12-05',
    paidAt: '2026-12-05T10:00:00Z',
    paidBy: 'Юлія',
    amount: 5600,
    expense: 'Voided',
  },
};
const november: PayrollMonth = {
  month: '2026-11',
  workDays: 20,
  commissionPercent: 4,
  fixedAmount: 2000,
  accrued: 11_200,
  paid: 5600,
  toPay: 5600,
  managers: [nastia, vadym],
  leftOut: [
    {
      dealId: 'd-9',
      title: 'Халати',
      customerName: null,
      managerName: 'Настя',
      openedOn: '2026-11-09',
      prepaidOn: null,
      base: 300,
      reason: 'NoPrepayment',
    },
  ],
};

const saved = () => ({ unwrap: () => Promise.resolve(undefined) });
const refused = (message: string) => ({
  unwrap: () => Promise.reject(new Error(message)),
});

const renderPage = (...actions: string[]) =>
  render(
    <MemoryRouter initialEntries={['/crm/manager-payroll?month=2026-11']}>
      <PageRightsProvider can={(action) => actions.includes(action)}>
        <ManagerPayrollPage />
      </PageRightsProvider>
    </MemoryRouter>,
  );

beforeEach(() => {
  api.month = november;
  api.months = [];
  for (const call of [api.setDays, api.setRates, api.pay, api.cancel])
    call.mockReset().mockImplementation(saved);
});
afterEach(cleanup);

describe('ManagerPayrollPage (MPAY-001)', () => {
  it('shows the sums of a manager and opens the deals they are counted from', async () => {
    renderPage('create', 'edit', 'delete');

    expect(api.months[0]).toBe('2026-11');
    expect(screen.getByText(/− ретробонус 10\s000,00 ₴/)).toBeInTheDocument();
    expect(screen.getAllByText('20 з 20 робочих днів')).toHaveLength(2);
    expect(screen.queryByRole('link', { name: 'Куртки' })).toBeNull();

    await userEvent.click(screen.getByRole('button', { name: 'Угоди: Настя' }));
    const deals = screen.getByRole('table', { name: 'Угоди: Настя' });
    expect(within(deals).getByRole('link', { name: 'Куртки' })).toHaveAttribute(
      'href',
      '/crm/deals?deal=d-1',
    );
    expect(within(deals).getByText(/^3\s600,00 ₴$/)).toBeInTheDocument();
  });

  it('lists the deals left out with the reason (SC-02)', async () => {
    renderPage();

    await userEvent.click(screen.getByRole('button', { name: 'Показати' }));
    expect(screen.getByText('Немає дати передоплати')).toBeInTheDocument();
  });

  it('pays the sum on the page once per attempt and keeps the id on a retry (SC-06, SC-07)', async () => {
    api.pay.mockImplementationOnce(() => refused('Розрахунок змінився.'));
    renderPage('create');

    await userEvent.click(screen.getByRole('button', { name: 'Виплатити: Настя' }));
    const submit = screen.getByRole('button', { name: /^Виплатити 5\s600,00 ₴$/ });
    await userEvent.click(submit);
    expect(screen.getByText('Оберіть категорію.')).toBeInTheDocument();
    expect(api.pay).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('combobox', { name: /Категорія/ }));
    await userEvent.click(await screen.findByRole('option', { name: 'Персонал › Зарплата' }));
    await userEvent.click(submit);
    expect(await screen.findByText('Розрахунок змінився.')).toBeInTheDocument();
    await userEvent.click(submit);
    expect(await screen.findByText('Виплату збережено.')).toBeInTheDocument();

    const [first, second] = api.pay.mock.calls.map(([body]) => body);
    expect(first).toMatchObject({
      month: '2026-11',
      input: { userId: 5, accountId: 'a-1', categoryId: 'c-1', expectedAmount: 5600 },
    });
    expect(second.requestId).toBe(first.requestId);
  });

  it('shows a payout with a voided expense and cancels it after a question (SC-09)', async () => {
    renderPage('delete');

    expect(screen.getByText('Витрату анульовано в «Бухгалтерії»')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Скасувати виплату: Вадим' }));
    const dialog = screen.getByRole('dialog', { name: 'Скасувати виплату?' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Скасувати виплату' }));
    await waitFor(() => expect(api.cancel).toHaveBeenCalledWith('p-1'));
  });

  it('saves the working days without the paid manager (SC-03)', async () => {
    renderPage('edit');

    await userEvent.click(screen.getByRole('button', { name: 'Робочі дні' }));
    expect(screen.getByRole('textbox', { name: 'Вадим' })).toBeDisabled();
    await userEvent.type(screen.getByRole('textbox', { name: 'Настя' }), '10');
    await userEvent.click(screen.getByRole('button', { name: 'Зберегти' }));
    await waitFor(() =>
      expect(api.setDays).toHaveBeenCalledWith({
        month: '2026-11',
        input: { workDays: 20, managers: [{ userId: 5, workedDays: 10 }] },
      }),
    );
  });

  it('saves the rates from a month on and shows the history (SC-10)', async () => {
    renderPage('edit');

    await userEvent.click(screen.getByRole('button', { name: 'Ставки' }));
    expect(screen.getByText('Від місяця: Жовтень 2026')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Діють з місяця/), { target: { value: '2027-01' } });
    fireEvent.change(screen.getByLabelText(/Відсоток від угод/), { target: { value: '5' } });
    await userEvent.click(screen.getByRole('button', { name: 'Зберегти' }));
    await waitFor(() =>
      expect(api.setRates).toHaveBeenCalledWith({
        fromMonth: '2027-01',
        commissionPercent: 5,
        fixedAmount: 2000,
      }),
    );
  });

  it('gives no action to a person who may only see the page (SC-11)', () => {
    renderPage();

    for (const name of [/Виплатити/, /Скасувати виплату/, 'Робочі дні', 'Ставки'])
      expect(screen.queryByRole('button', { name })).toBeNull();
    expect(screen.getByText('Не виплачено')).toBeInTheDocument();
  });
});
