import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { CustomerDeals } from './customer-deals';

const fixture = vi.hoisted(() => ({ queries: [] as unknown[] }));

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
            responsibleName: null,
            funnelName: null,
            stageName: 'Оплачено',
            total: 100,
            currency: 'UAH',
            result: null,
            openedAt: '2026-12-01T10:00:00Z',
            closedAt: null,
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
        <CustomerDeals customerPublicId="c-1" />
        <Location />
      </MemoryRouter>,
    );

    expect(fixture.queries.at(-1)).toEqual({ page: 1, pageSize: 20, customerId: 'c-1' });
    const grid = await screen.findByRole('grid', { name: 'Угоди' });
    expect(within(grid).queryByText('ТОВ «Мрія»')).not.toBeInTheDocument();

    await userEvent.click(within(grid).getByText('Куртки для СТО'));
    expect(screen.getByRole('status', { name: 'Адреса' })).toHaveTextContent('/crm/deals?deal=d1');
  });
});
