import { act, renderHook } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { dealsSearchDelayMs, useDealsPage } from './use-deals-page';

import type { DealsQuery } from '@admin/deals/model';
import type { ReactNode } from 'react';

const fixture = vi.hoisted(() => ({ queries: [] as unknown[] }));

vi.mock('@admin/deals/data-access', () => ({
  useGetDealsQuery: (query: unknown) => {
    fixture.queries.push(query);
    return {
      data: { items: [], page: 1, pageSize: 50, total: 0, totals: [] },
      isSuccess: true,
      isFetching: false,
      refetch: vi.fn(),
    };
  },
  useGetDealOptionsQuery: () => ({
    data: { responsibles: [], funnelNames: [], stageNames: [] },
  }),
  useImportDealsFromKeepinCrmMutation: () => [vi.fn(), { isLoading: false }],
}));

function setup(url: string) {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={[url]}>{children}</MemoryRouter>
  );
  return renderHook(() => ({ page: useDealsPage(), location: useLocation() }), { wrapper });
}

const lastQuery = () => fixture.queries.at(-1) as DealsQuery;

afterEach(() => {
  vi.useRealTimers();
  fixture.queries = [];
});

describe('useDealsPage', () => {
  it('reads the request and the open deal from the URL', () => {
    const { result } = setup('/crm/deals?q=куртка&stage=Нова&page=2&deal=d1');

    expect(lastQuery()).toEqual({ page: 2, pageSize: 50, search: 'куртка', stage: 'Нова' });
    expect(result.current.page.search).toBe('куртка');
    expect(result.current.page.openId).toBe('d1');
    expect(result.current.page.stages).toEqual(['Нова']);
  });

  it('writes a stage back to the URL on page 1 and keeps the open deal', () => {
    const { result } = setup('/crm/deals?page=3&deal=d1');

    act(() => result.current.page.setStage('Оплачено'));
    const params = new URLSearchParams(result.current.location.search);
    expect(Object.fromEntries(params)).toEqual({ stage: 'Оплачено', deal: 'd1' });
    expect(lastQuery()).toMatchObject({ page: 1, stage: 'Оплачено' });

    act(() => result.current.page.close());
    expect(result.current.location.search).toBe(`?stage=${encodeURIComponent('Оплачено')}`);
  });

  it('writes the employee and the period to the URL and back to page 1', () => {
    const { result } = setup('/crm/deals?page=3');

    act(() => result.current.page.setResponsible(5));
    act(() => result.current.page.setPeriod({ from: '2026-12-01', to: '2026-12-31' }));

    expect(Object.fromEntries(new URLSearchParams(result.current.location.search))).toEqual({
      resp: '5',
      from: '2026-12-01',
      to: '2026-12-31',
    });
    expect(lastQuery()).toMatchObject({
      page: 1,
      responsibleUserId: 5,
      openedFrom: '2026-12-01',
      openedTo: '2026-12-31',
    });
  });

  it('asks the server only after the search pause, from page 1', () => {
    vi.useFakeTimers();
    const { result } = setup('/crm/deals?page=2');

    act(() => result.current.page.setSearch('кур'));
    act(() => vi.advanceTimersByTime(dealsSearchDelayMs - 1));
    act(() => result.current.page.setSearch('куртка '));
    act(() => vi.advanceTimersByTime(dealsSearchDelayMs - 1));
    expect(lastQuery()).toMatchObject({ page: 2, search: undefined });

    act(() => vi.advanceTimersByTime(1));
    expect(lastQuery()).toMatchObject({ page: 1, search: 'куртка' });
    expect(result.current.location.search).toBe(`?q=${encodeURIComponent('куртка')}`);
  });
});
