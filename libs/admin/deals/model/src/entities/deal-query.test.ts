import { describe, expect, it } from 'vitest';

import {
  dealsQueryFromParams,
  dealsQueryIsFiltered,
  dealsQueryToParams,
  mergeDealStages,
} from './deal-query';

import type { DealSummary } from './deal';

const deal = (stageName: string | null): DealSummary => ({
  id: 'd1',
  title: 'Угода',
  customerId: null,
  customerName: null,
  legalEntityId: null,
  legalEntityName: null,
  responsibleUserId: null,
  responsibleName: null,
  funnelName: null,
  stageName,
  total: 0,
  currency: 'UAH',
  retroBonus: 0,
  salaryBase: 0,
  result: null,
  openedAt: '2026-12-09T10:00:00Z',
  closedAt: null,
  prepaidOn: null,
  keepinCrmAgreementId: null,
});

describe('deals query', () => {
  it('reads the first page of 50 without filters from an empty URL', () => {
    expect(dealsQueryFromParams(new URLSearchParams())).toEqual({
      page: 1,
      pageSize: 50,
      search: undefined,
      stage: undefined,
    });
  });

  it('reads the search, the stage and the page and ignores a broken page', () => {
    expect(dealsQueryFromParams(new URLSearchParams('q= куртка &stage=Оплачено&page=3'))).toEqual({
      page: 3,
      pageSize: 50,
      search: 'куртка',
      stage: 'Оплачено',
    });
    expect(dealsQueryFromParams(new URLSearchParams('page=-2')).page).toBe(1);
  });

  it('reads and writes the employee and the period, ignoring a broken date', () => {
    const query = dealsQueryFromParams(new URLSearchParams('resp=5&from=2026-12-01&to=2026-12-31'));
    expect(query).toMatchObject({
      responsibleUserId: 5,
      openedFrom: '2026-12-01',
      openedTo: '2026-12-31',
    });
    expect(dealsQueryToParams(query).toString()).toBe('resp=5&from=2026-12-01&to=2026-12-31');
    expect(dealsQueryFromParams(new URLSearchParams('from=вчора&resp=x'))).toMatchObject({
      responsibleUserId: undefined,
      openedFrom: undefined,
    });
  });

  it('writes only what narrows the list', () => {
    expect(dealsQueryToParams({ page: 1, pageSize: 50 }).toString()).toBe('');
    expect(
      dealsQueryToParams({ page: 2, pageSize: 50, search: 'шви', stage: 'Нова' }).toString(),
    ).toBe('q=%D1%88%D0%B2%D0%B8&stage=%D0%9D%D0%BE%D0%B2%D0%B0&page=2');
  });

  it('is filtered by the search or the stage, not by the page', () => {
    expect(dealsQueryIsFiltered({ page: 4, pageSize: 50 })).toBe(false);
    expect(dealsQueryIsFiltered({ page: 1, pageSize: 50, stage: 'Нова' })).toBe(true);
    expect(dealsQueryIsFiltered({ page: 1, pageSize: 50, responsibleUserId: 5 })).toBe(true);
    expect(dealsQueryIsFiltered({ page: 1, pageSize: 50, openedTo: '2026-12-31' })).toBe(true);
  });
});

describe('mergeDealStages', () => {
  it('keeps the stages seen before, adds the page and the chosen one, sorted without repeats', () => {
    expect(
      mergeDealStages(['Оплачено'], [deal('Нова'), deal(null), deal('Оплачено')], 'Відмова'),
    ).toEqual(['Відмова', 'Нова', 'Оплачено']);
  });
});
