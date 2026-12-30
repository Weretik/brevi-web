import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import DashboardPage from './dashboard-page';

import type { WorkshopDashboard } from '@admin/production/model';
import type { BookingReport, HardwareReport } from '@admin/warehouse/model';

const dashboard: WorkshopDashboard = {
  today: '2026-11-05',
  openOrders: 2,
  openPieces: 75,
  lateOrders: 1,
  readyOrders: 1,
  readyPieces: 15,
  stages: [
    {
      stage: 1,
      label: 'Нове',
      orders: [
        {
          id: 7,
          number: 31,
          clientName: 'ТОВ «Нива»',
          product: 'Халат робочий',
          items: 2,
          quantity: 60,
          progress: 25,
          dueDate: '2026-11-01',
          isLate: true,
        },
      ],
    },
    { stage: 7, label: 'Готово до відвантаження', orders: [] },
  ],
  hours: [{ employeeId: 3, name: 'Андреева', minutes: 960 }],
};

const pair = (fabricName: string, color: string, toOrder: number, shortage: number) => ({
  fabricCode: fabricName,
  fabricName,
  color,
  supplier: null,
  needBy: null,
  stock: 0,
  need: 0,
  reserved: 0,
  free: 0,
  toOrder,
  shortage,
  items: [],
});

const booking: BookingReport = {
  reserved: 0,
  free: 0,
  toOrder: 140,
  pairs: [
    pair('Грета', 'синій', 140, 0),
    pair('Канвас', 'чорний', 0, 12),
    pair('Оксфорд', 'сірий', 0, 0),
  ],
  unknown: [],
  calculatedAt: '2026-11-11T10:00:00Z',
  canReceive: false,
};

const hardware: HardwareReport = {
  orders: 1,
  items: 1,
  needs: [
    {
      code: 'ACC-1',
      name: 'Блискавка 18 см',
      nameChecked: true,
      note: null,
      unit: 'Piece',
      quantity: 120,
      dueDate: null,
      orders: [],
    },
  ],
  incomplete: [],
  calculatedAt: '2026-11-11T10:00:00Z',
};

const order = (id: number, number: number, clientName: string, nearestDueDate: string) => ({
  id,
  number,
  status: 'New',
  clientName,
  quoteId: null,
  quoteNumber: null,
  managerName: 'Олена',
  orderDate: '2026-11-01',
  itemsCount: 1,
  totalQuantity: 10,
  nearestDueDate,
  isTransferred: false,
  updatedAt: '2026-11-01T10:00:00Z',
  stage: 'Cutting',
  shippedQuantity: 0,
  items: [],
});

const ordersQuery = vi.fn();
const overviewQuery = vi.fn();

vi.mock('@admin/production/data-access', () => ({
  useGetWorkshopDashboardQuery: (_: unknown, options: { skip: boolean }) =>
    options.skip ? {} : { data: dashboard },
  useGetProductionOrdersQuery: (query: unknown, options: { skip: boolean }) => {
    ordersQuery(query);
    return options.skip
      ? {}
      : {
          data: {
            items: [order(9, 44, 'Метінвест', '2026-01-02'), order(10, 45, 'АТБ', '2099-11-18')],
            total: 2,
          },
        };
  },
}));
const salesMonths: string[] = [];
const sale = (dealId: string, title: string, managerId: number, managerName: string) => ({
  dealId,
  title,
  openedOn: '2026-12-03',
  customerId: null,
  customerName: 'ТОВ «Нива»',
  managerId,
  managerName,
  stageName: 'В роботі',
  amount: managerId * 1000,
});
vi.mock('@admin/deals/data-access', () => ({
  useGetMonthSalesQuery: (month: string) => {
    salesMonths.push(month);
    return {
      data: {
        month,
        total: 5000,
        count: 2,
        withoutPrepayment: 3,
        managers: [
          { userId: 2, name: 'Вадим', total: 2000, count: 1 },
          { userId: 3, name: 'Настя', total: 3000, count: 1 },
        ],
        months: [
          { month: '2026-01', total: 0, count: 0, parts: [] },
          {
            month: '2026-12',
            total: 5000,
            count: 2,
            parts: [{ userId: 3, total: 3000, count: 1 }],
          },
        ],
        sales: [sale('d-1', 'Куртки', 2, 'Вадим'), sale('d-2', 'Халати', 3, 'Настя')],
      },
      isFetching: false,
      isError: false,
      refetch: vi.fn(),
    };
  },
}));
vi.mock('@admin/leads/data-access', () => ({
  useGetLeadStatsQuery: (_: unknown, options: { skip: boolean }) =>
    options.skip
      ? {}
      : {
          data: {
            callsInPeriod: 41,
            managers: [
              {
                manager: { userId: 2, name: 'Марина' },
                inWork: 9,
                calls: 14,
                reachedPercent: 70,
                offers: 1,
                clients: 0,
                overdue: 2,
              },
            ],
          },
        },
  useGetLeadMyDayQuery: (_: unknown, options: { skip: boolean }) =>
    options.skip
      ? {}
      : {
          data: {
            queue: [
              { id: 1, company: 'ТОВ «Агросвіт»', isOverdue: true, nextContactAt: null },
              { id: 2, company: 'ПП «Колос»', isOverdue: false, nextContactAt: null },
            ],
            later: [],
            callsToday: 5,
            plannedToday: 17,
            free: 3,
          },
        },
}));
vi.mock('@admin/tasks/data-access', () => ({
  useGetTaskOverviewQuery: (_: unknown, options: { skip: boolean }) =>
    options.skip
      ? {}
      : {
          data: {
            open: 9,
            overdue: 2,
            urgent: 1,
            new: 0,
            inProgress: 0,
            done: 0,
            doneLastWeek: 0,
            onTimePercent: null,
            load: [],
          },
        },
  useListTasksQuery: (_: unknown, options: { skip: boolean }) =>
    options.skip
      ? {}
      : {
          data: {
            items: [
              {
                id: 1,
                title: 'Надіслати КП',
                isOverdue: true,
                isUrgent: false,
                dueAt: '2026-11-10T10:00:00Z',
                customerName: 'Кернел',
              },
              {
                id: 2,
                title: 'Узгодити макет',
                isOverdue: false,
                isUrgent: true,
                dueAt: '2026-11-12T10:00:00Z',
                customerName: null,
              },
              {
                id: 3,
                title: 'Спокійне',
                isOverdue: false,
                isUrgent: false,
                dueAt: '2026-11-20T10:00:00Z',
                customerName: null,
              },
            ],
            total: 3,
          },
        },
}));
vi.mock('@admin/warehouse/data-access', () => ({
  useGetFabricBookingQuery: (_: unknown, options: { skip: boolean }) =>
    options.skip ? {} : { data: booking },
  useGetHardwareOrderQuery: (_: unknown, options: { skip: boolean }) =>
    options.skip ? {} : { data: hardware },
}));
vi.mock('@admin/content/data-access', () => ({
  useGetSeoOverviewQuery: (_: unknown, options: { skip: boolean }) =>
    options.skip
      ? {}
      : {
          data: {
            siteProblems: ['NoGoogleVerification'],
            areas: [
              { area: 'Product', onSite: 40, withProblems: 2 },
              { area: 'Article', onSite: 6, withProblems: 0 },
            ],
            issues: [
              {
                area: 'Product',
                id: 'p1',
                name: 'Халат робочий',
                path: '/catalog/halat',
                problems: [
                  { kind: 'NoDescription', language: 'ru' },
                  { kind: 'TitleTooLong', language: null },
                ],
              },
            ],
          },
        },
}));
vi.mock('@admin/accounting/data-access', () => ({
  useGetFinanceOverviewQuery: (args: unknown, options: { skip: boolean }) => {
    overviewQuery(args);
    return options.skip
      ? {}
      : {
          data: {
            scope: 'Current',
            from: '2026-11-01',
            to: '2026-11-11',
            needsReviewCount: 4,
            needsCategoryCount: 3,
            needsCounterpartyCount: 0,
            currencies: [
              {
                currency: 'UAH',
                balanceMinor: 12_500_000,
                unconfirmedCutoverCount: 1,
                incomeMinor: 4_000_000,
                expenseMinor: 5_000_000,
                differenceMinor: -1_000_000,
                accountCount: 3,
                incomeCount: 5,
                expenseCount: 9,
                topExpenses: [{ categoryId: 'c1', name: 'Тканини', amountMinor: 3_000_000 }],
                otherExpenseMinor: 0,
                otherExpenseCategoryCount: 0,
              },
            ],
          },
        };
  },
}));
vi.mock('@admin/purchasing/data-access', () => ({
  useGetPurchaseInvoicesQuery: (_: unknown, options: { skip: boolean }) =>
    options.skip
      ? {}
      : {
          data: {
            items: [
              {
                messageId: 'm1',
                supplierId: null,
                supplierName: null,
                fromUser: 'Ірина',
                issues: ['Немає посилання на рахунок'],
                links: [],
              },
            ],
            total: 1,
            page: 1,
            pageSize: 25,
          },
        },
}));
vi.mock('@admin/quotes/data-access', () => ({
  useGetQuotePeriodQuery: (_: unknown, options: { skip: boolean }) =>
    options.skip
      ? {}
      : {
          data: {
            from: '2026-11-01',
            to: '2026-11-11',
            created: 38,
            sent: 20,
            managers: [{ manager: { userId: 2, name: 'Марина' }, created: 3, sent: 2 }],
          },
        },
  useListQuotesQuery: (_: unknown, options: { skip: boolean }) =>
    options.skip
      ? {}
      : {
          data: {
            items: [
              {
                id: 5,
                number: 'КП-0005',
                kind: 'Regular',
                status: 'Sent',
                internalName: 'Нива халати',
                companyName: 'ТОВ «Нива»',
                responsible: { userId: 2, name: 'Олена' },
                itemsCount: 2,
                updatedAt: '2026-11-04T10:00:00Z',
                lastSentAt: '2026-11-04T10:00:00Z',
                version: 1,
              },
            ],
            page: 1,
            pageSize: 6,
            total: 1,
          },
        },
}));

const renderFor = (...pages: string[]) =>
  render(
    <MemoryRouter>
      <DashboardPage useViewer={() => ({ canSee: (page) => pages.includes(page), userId: 2 })} />
    </MemoryRouter>,
  );

const chief = [
  'desk-workshop',
  'production-orders',
  'fabric-booking',
  'hardware-order',
  'quotes',
] as const;

beforeEach(() => window.localStorage.clear());
afterEach(cleanup);

describe('DashboardPage', () => {
  it('gives the head of the workshop the board, hours and shortages, without КП', () => {
    renderFor(...chief);

    expect(screen.getByRole('heading', { level: 1, name: 'Робочий стіл цеху' })).toBeVisible();
    expect(screen.queryByRole('tablist')).toBeNull();
    const metrics = screen.getByRole('region', { name: 'Показники' });
    expect(within(metrics).getByText('виробів 75')).toBeVisible();

    const board = screen.getByRole('region', { name: 'Дошка цеху' });
    const column = within(board).getByRole('region', { name: 'Нове' });
    expect(within(column).getByRole('link', { name: '№31' })).toHaveAttribute(
      'href',
      '/production/orders/7',
    );
    expect(screen.getByText('16 год')).toBeVisible();

    const fabric = screen.getByRole('region', { name: 'Не вистачає тканини' });
    expect(within(fabric).getByText('замовити 140 м')).toBeVisible();
    expect(within(fabric).getByText('мінус 12 м')).toBeVisible();
    expect(within(fabric).queryByText(/Оксфорд/)).toBeNull();
    const parts = screen.getByRole('region', { name: 'Фурнітура до замовлення' });
    expect(within(parts).getByText('120 шт')).toBeVisible();

    expect(screen.queryByRole('link', { name: 'КП-0005' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Новий розрахунок' })).toBeNull();
  });

  it('hides a block whose page the role lacks', () => {
    renderFor('desk-workshop', 'production-orders');

    expect(screen.getByRole('region', { name: 'Дошка цеху' })).toBeVisible();
    expect(screen.queryByRole('region', { name: 'Не вистачає тканини' })).toBeNull();
    expect(screen.queryByRole('region', { name: 'Фурнітура до замовлення' })).toBeNull();
  });

  it('shows the month sales to whoever sees «Угоди», with the filter and the months (DEAL-004)', () => {
    renderFor('desk-sales', 'deals');

    const block = screen.getByRole('region', { name: 'Продажі за місяць' });
    expect(within(block).getByRole('link', { name: 'Куртки' })).toHaveAttribute(
      'href',
      '/crm/deals?deal=d-1',
    );
    expect(within(block).getByText('Не враховано без «Дати передоплати»: 3 угоди.')).toBeVisible();

    fireEvent.click(within(block).getByRole('button', { name: 'Настя' }));
    expect(within(block).queryByRole('link', { name: 'Куртки' })).toBeNull();
    expect(within(block).getByRole('link', { name: 'Халати' })).toBeVisible();

    fireEvent.click(within(block).getByRole('button', { name: /^Січень 2026/ }));
    expect(salesMonths.at(-1)).toBe('2026-01');
    fireEvent.click(within(block).getByRole('button', { name: 'Попередній місяць' }));
    expect(salesMonths.at(-1)).toBe('2025-12');
  });

  it('hides the month sales without «Угоди»', () => {
    renderFor('desk-sales', 'desk-main', 'quotes');

    expect(screen.queryByRole('region', { name: 'Продажі за місяць' })).toBeNull();
  });

  it('gives a manager their day: calls, burning tasks, own КП and own orders in the workshop', () => {
    renderFor('desk-sales', 'leads', 'tasks', 'quotes', 'production-orders', 'embroidery');

    expect(screen.getByRole('heading', { level: 1, name: 'Робочий стіл менеджера' })).toBeVisible();
    const metrics = screen.getByRole('region', { name: 'Показники' });
    expect(within(metrics).getByText('5 з 17')).toBeVisible();
    expect(within(metrics).getByText('2 прострочено')).toBeVisible();
    expect(within(metrics).getByText('1 запізнюється')).toBeVisible();

    const calls = screen.getByRole('region', { name: 'Черга дзвінків' });
    expect(within(calls).getByText('прострочено')).toBeVisible();
    const tasks = screen.getByRole('region', { name: 'Завдання, що горять' });
    expect(within(tasks).getByText('Надіслати КП · Кернел')).toBeVisible();
    expect(within(tasks).getByText('терміново')).toBeVisible();
    expect(within(tasks).queryByText('Спокійне')).toBeNull();

    expect(screen.getByRole('heading', { name: 'Мої КП' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'КП-0005' })).toHaveAttribute('href', '/crm/quotes/5');
    const orders = screen.getByRole('region', { name: 'Мої замовлення в цеху' });
    expect(within(orders).getByRole('link', { name: '№44 Метінвест' })).toHaveAttribute(
      'href',
      '/production/orders/9',
    );
    expect(within(orders).getByText('запізнюється')).toBeVisible();
    expect(within(orders).getByText('до 18.11')).toBeVisible();
    expect(ordersQuery).toHaveBeenCalledWith(
      expect.objectContaining({ status: 'New', managerUserId: 2, sort: 'due' }),
    );

    expect(screen.getByRole('link', { name: 'Ціна вишивки' })).toHaveAttribute(
      'href',
      '/crm/embroidery',
    );
    expect(screen.getByRole('link', { name: 'Новий розрахунок' })).toHaveAttribute(
      'href',
      '/crm/quotes/new',
    );
    expect(screen.queryByRole('link', { name: 'Клієнти' })).toBeNull();
    expect(screen.queryByRole('region', { name: 'Дошка цеху' })).toBeNull();
  });

  it('gives the SEO specialist what the site still misses for search', () => {
    renderFor('desk-seo', 'content-seo-overview', 'content-products', 'content-seo-settings');

    expect(screen.getByRole('heading', { level: 1, name: 'Робочий стіл SEO' })).toBeVisible();
    expect(screen.getByText('Немає коду підтвердження Google Search Console.')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Відкрити налаштування' })).toHaveAttribute(
      'href',
      '/content/seo-settings',
    );
    const metrics = screen.getByRole('region', { name: 'Показники' });
    expect(within(metrics).getByText('з проблемами: 2')).toBeVisible();
    expect(within(metrics).queryByText('з проблемами: 0')).toBeNull();

    const fix = screen.getByRole('region', { name: 'Що виправити для пошуку' });
    expect(within(fix).getByRole('link', { name: 'Товари сайту: Халат робочий' })).toHaveAttribute(
      'href',
      '/content/products',
    );
    expect(within(fix).getByText('Немає SEO-опису (рос.) · ще 1')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Товари сайту' })).toHaveAttribute(
      'href',
      '/content/products',
    );
    expect(screen.queryByRole('link', { name: 'Статті' })).toBeNull();
  });

  it('gives the accountant the balance, the month, what waits for review and invoices with problems', () => {
    renderFor('desk-accounting', 'accounting', 'purchase-invoices');

    expect(
      screen.getByRole('heading', { level: 1, name: 'Робочий стіл бухгалтера' }),
    ).toBeVisible();
    expect(overviewQuery).toHaveBeenCalledWith(
      expect.objectContaining({ from: expect.stringMatching(/-01$/), scope: 'Current' }),
    );
    const metrics = screen.getByRole('region', { name: 'Показники' });
    expect(within(metrics).getByText('не підтверджено рахунків: 1')).toBeVisible();
    expect(within(metrics).getByText('витрат більше')).toBeVisible();

    const review = screen.getByRole('region', { name: 'Потребують перевірки' });
    expect(within(review).getByText('Без категорії')).toBeVisible();
    expect(within(review).getByText('операцій: 3')).toBeVisible();
    expect(within(review).queryByText('Контрагент не підтверджений')).toBeNull();

    const invoices = screen.getByRole('region', { name: 'Рахунки на закупку з проблемами' });
    expect(within(invoices).getByText('Ірина')).toBeVisible();
    expect(within(invoices).getByText('Немає посилання на рахунок')).toBeVisible();
    expect(screen.getByText('Тканини')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Операції' })).toHaveAttribute(
      'href',
      '/accounting/transactions',
    );
  });

  it('tells the accountant who opens the books when the role has no right to them yet', () => {
    renderFor('desk-accounting');

    expect(screen.getByText(/Їх відкриває директор/)).toBeVisible();
    expect(screen.queryByRole('region', { name: 'Показники' })).toBeNull();
  });

  it('gives the director the main desk with what needs attention and every other desk folded', () => {
    renderFor(
      'desk-main',
      'desk-workshop',
      'desk-sales',
      'quotes',
      'lead-stats',
      'production-orders',
      'fabric-booking',
      'accounting',
      'content-seo-overview',
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Робочий стіл' })).toBeVisible();
    expect(screen.queryByRole('tablist')).toBeNull();
    const metrics = screen.getByRole('region', { name: 'Показники' });
    expect(within(metrics).getByText('надіслано 20')).toBeVisible();
    expect(within(metrics).getByText('41')).toBeVisible();
    expect(within(metrics).getByText('1 прострочено')).toBeVisible();

    const attention = screen.getByRole('region', { name: 'Потребує уваги' });
    expect(
      within(attention).getByRole('link', { name: 'Цех: замовлення прострочено' }),
    ).toHaveAttribute('href', '/production/orders');
    expect(within(attention).getByText('Продажі: Марина, прострочені дзвінки')).toBeVisible();
    expect(within(attention).getByText('Бухгалтерія: операції на перевірку')).toBeVisible();
    expect(within(attention).getByText('Сайт: сторінки з проблемами для пошуку')).toBeVisible();
    expect(within(attention).queryByText('Склад: фурнітура до замовлення')).toBeNull();

    const managers = screen.getByRole('region', { name: 'Менеджери сьогодні' });
    expect(within(managers).getByText('дзвінків 14 · КП 3 · у роботі 9')).toBeVisible();

    expect(screen.queryByRole('region', { name: 'Дошка цеху' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Цех' }));
    expect(screen.getByRole('region', { name: 'Дошка цеху' })).toBeVisible();
    expect(window.localStorage.getItem('brevi-admin:desks-open')).toBe('["workshop"]');
    expect(screen.getByRole('button', { name: 'Продажі' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('lets a person with several desks switch them and remembers the choice', () => {
    renderFor(...chief, 'desk-sales');

    expect(screen.getByRole('heading', { level: 1, name: 'Робочий стіл' })).toBeVisible();
    expect(screen.getByRole('tab', { name: 'Цех' })).toHaveAttribute('aria-selected', 'true');
    fireEvent.click(screen.getByRole('tab', { name: 'Продажі' }));

    expect(screen.getByRole('link', { name: 'КП-0005' })).toBeVisible();
    expect(window.localStorage.getItem('brevi-admin:desk')).toBe('sales');
  });

  it('shows no desk to a role without one', () => {
    renderFor('quotes', 'production-orders');

    expect(screen.queryByRole('region', { name: 'Дошка цеху' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Новий розрахунок' })).toBeNull();
    expect(screen.getByText('Оберіть розділ у меню ліворуч.')).toBeVisible();
  });
});
