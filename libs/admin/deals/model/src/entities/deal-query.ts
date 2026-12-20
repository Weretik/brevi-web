import type { DealsQuery, DealSummary } from './deal';

/** R-01: one page of «Угоди» holds 50 deals. */
export const dealsPageSize = 50;

function positive(value: string | null): number | undefined {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : undefined;
}

function text(value: string | null): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function day(value: string | null): string | undefined {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : undefined;
}

/** The request the URL describes (`?q=&stage=&resp=&from=&to=&page=`); broken values are ignored. */
export function dealsQueryFromParams(params: URLSearchParams): DealsQuery {
  return {
    page: positive(params.get('page')) ?? 1,
    pageSize: dealsPageSize,
    search: text(params.get('q')),
    stage: text(params.get('stage')),
    responsibleUserId: positive(params.get('resp')),
    openedFrom: day(params.get('from')),
    openedTo: day(params.get('to')),
  };
}

/** The URL of a request: the first page and empty values are left out. */
export function dealsQueryToParams(query: DealsQuery): URLSearchParams {
  const params = new URLSearchParams();
  if (query.search) params.set('q', query.search);
  if (query.stage) params.set('stage', query.stage);
  if (query.responsibleUserId) params.set('resp', String(query.responsibleUserId));
  if (query.openedFrom) params.set('from', query.openedFrom);
  if (query.openedTo) params.set('to', query.openedTo);
  if (query.page > 1) params.set('page', String(query.page));
  return params;
}

/** True when the search, the stage, the employee or the period narrows the list. */
export function dealsQueryIsFiltered(query: DealsQuery): boolean {
  return Boolean(
    query.search || query.stage || query.responsibleUserId || query.openedFrom || query.openedTo,
  );
}

/**
 * The stages the filter offers (there is no stages endpoint): those seen so far, those of the loaded
 * page and the chosen one, sorted in Ukrainian order without repeats.
 */
export function mergeDealStages(
  known: readonly string[],
  deals: readonly DealSummary[],
  selected?: string,
): string[] {
  const all = new Set(known);
  for (const deal of deals) if (deal.stageName) all.add(deal.stageName);
  if (selected) all.add(selected);
  return [...all].sort((a, b) => a.localeCompare(b, 'uk'));
}
