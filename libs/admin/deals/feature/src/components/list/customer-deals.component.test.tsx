import { PageRightsProvider } from '@admin/shared/ui';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { CustomerDeals } from './customer-deals';

const fixture = vi.hoisted(() => ({ queries: [] as unknown[], createDeal: vi.fn() }));

vi.mock('@admin/deals/data-access', () => ({
  useGetDealsQuery: (query: unknown) => {
    fixture.queries.push(query);
    return {
      data: {
        items: [
          {
            id: 'd1',
            title: 'Куртки для СТО',
            customerId: 'c-1',
            customerName: 'ТОВ «Мрія»',
            responsibleUserId: 5,
            responsibleName: 'Олена Коваль',
            funnelName: null,
            stageName: 'Оплачено',
            total: 100,
            currency: 'UAH',
            retroBonus: 0,
            salaryBase: 100,
            result: null,
            openedAt: '2026-12-01T10:00:00Z',
            closedAt: null,
            prepaidOn: null,
            keepinCrmAgreementId: 1,
          },
        ],
        page: 1,
        pageSize: 20,
        total: 1,
      },
      isFetching: false,
      isError: false,
    };
  },
  useGetDealQuery: () => ({ currentData: undefined, isFetching: false, isError: false }),
  useGetDealOptionsQuery: () => ({ data: undefined }),
  useCreateDealMutation: () => [fixture.createDeal, { isLoading: false }],
  useEditDealMutation: () => [vi.fn(), { isLoading: false }],
  useDeleteDealMutation: () => [vi.fn(), { isLoading: false }],
  useGetDealLinksQuery: () => ({ data: [], isFetching: false, isError: false }),
}));

vi.mock('@admin/counterparties/data-access', () => ({
  useListCustomersQuery: () => ({ data: undefined }),
  useGetCustomerNamesQuery: () => ({ currentData: undefined }),
}));

function Location() {
  const location = useLocation();
  return <output aria-label="Адреса">{location.pathname + location.search}</output>;
}

afterEach(() => {
  cleanup();
  fixture.queries = [];
});

describe('CustomerDeals', () => {
  it("asks for the client's deals without the client column and opens a deal on «Угоди»", async () => {
    render(
      <MemoryRouter initialEntries={['/crm/counterparties/clients/c-1?tab=deals']}>
        <CustomerDeals customerPublicId="c-1" customerName="ТОВ «Мрія»" />
        <Location />
      </MemoryRouter>,
    );

    expect(fixture.queries.at(-1)).toEqual({ page: 1, pageSize: 20, customerId: 'c-1' });
    const grid = await screen.findByRole('grid', { name: 'Угоди' });
    expect(within(grid).queryByText('ТОВ «Мрія»')).not.toBeInTheDocument();
    // DEAL-003 SC-03: the responsible employee is on the client card tab too.
    expect(within(grid).getByText('Олена Коваль')).toBeInTheDocument();

    await userEvent.click(within(grid).getByText('Куртки для СТО'));
    expect(screen.getByRole('status', { name: 'Адреса' })).toHaveTextContent('/crm/deals?deal=d1');
  });

  it('makes a deal for this client from the card when «Створювати» on deals is allowed (SC-02)', async () => {
    fixture.createDeal.mockReturnValue({ unwrap: () => Promise.resolve({ id: 'new-1' }) });
    render(
      <MemoryRouter>
        <PageRightsProvider can={(action, page) => page === 'deals' && action === 'create'}>
          <CustomerDeals customerPublicId="c-1" customerName="ТОВ «Мрія»" />
        </PageRightsProvider>
      </MemoryRouter>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Нова угода' }));
    expect(screen.getByRole('combobox', { name: /Клієнт/ })).toHaveValue('ТОВ «Мрія»');
    await userEvent.type(screen.getByRole('textbox', { name: /Назва/ }), 'Фартухи');
    const total = screen.getByRole('textbox', { name: 'Сума' });
    await userEvent.clear(total);
    await userEvent.type(total, '1200');
    await userEvent.click(screen.getByRole('button', { name: 'Створити угоду' }));

    await waitFor(() =>
      expect(fixture.createDeal.mock.calls[0]?.[0]).toMatchObject({
        input: { title: 'Фартухи', customerId: 'c-1', total: 1200, lines: [] },
      }),
    );
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Створити угоду' })).not.toBeInTheDocument(),
    );
  });

  it('hides «Нова угода» without the right on deals', () => {
    render(
      <MemoryRouter>
        <PageRightsProvider can={(action, page) => page !== 'deals' || action === 'edit'}>
          <CustomerDeals customerPublicId="c-1" customerName="ТОВ «Мрія»" />
        </PageRightsProvider>
      </MemoryRouter>,
    );
    expect(screen.queryByRole('button', { name: 'Нова угода' })).not.toBeInTheDocument();
  });
});
