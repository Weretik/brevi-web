import { useGetDealOptionsQuery, useGetDealsQuery } from '@admin/deals/data-access';
import {
  dealsQueryFromParams,
  dealsQueryIsFiltered,
  dealsQueryToParams,
  mergeDealStages,
} from '@admin/deals/model';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import { useDealsImport } from '../components/import/use-deals-import';

import type { DealsQuery, DealSummary } from '@admin/deals/model';

/** R-02: the search waits this long after the last key before it asks the server. */
export const dealsSearchDelayMs = 300;

/** `?deal=new` opens «Нова угода». */
export const newDeal = 'new';

/**
 * «Угоди»: the request kept in the URL, the search pause, the stages in use, the open or new deal
 * (`?deal=<id>`, `?deal=new`) and «Оновити з KeepinCRM».
 */
export function useDealsPage() {
  const [params, setParams] = useSearchParams();
  const query = useMemo(() => dealsQueryFromParams(params), [params]);
  const openId = params.get('deal');
  // The router's updater sees the params of its own render; the pause reads the latest ones here.
  const latest = useRef({ query, openId });
  latest.current = { query, openId };
  const [search, setSearch] = useState(query.search ?? '');
  const [knownStages, setKnownStages] = useState<string[]>([]);
  const list = useGetDealsQuery(query);
  const options = useGetDealOptionsQuery();
  const items = list.data?.items;
  const imports = useDealsImport();

  function go(next: DealsQuery, deal: string | null = latest.current.openId) {
    const url = dealsQueryToParams(next);
    if (deal) url.set('deal', deal);
    setParams(url, { replace: true });
  }

  useEffect(() => {
    if (items?.length) setKnownStages((known) => mergeDealStages(known, items));
  }, [items]);

  useEffect(() => {
    const next = search.trim() || undefined;
    if (next === query.search) return;
    const timer = setTimeout(
      () => go({ ...latest.current.query, page: 1, search: next }),
      dealsSearchDelayMs,
    );
    return () => clearTimeout(timer);
    // Only a typed change starts the pause; the query follows the URL.
  }, [search]);

  const filtered = dealsQueryIsFiltered(query);
  return {
    query,
    search,
    setSearch,
    deals: items ?? [],
    total: list.data?.total ?? 0,
    loading: list.isFetching,
    /** Nothing imported yet: the page explains where deals come from instead of an empty table. */
    nothingImported: !filtered && list.isSuccess && !list.isFetching && list.data.total === 0,
    error: list.error ? adminApiErrorMessage(list.error, 'Не вдалося завантажити угоди.') : null,
    reload: list.refetch,
    stages: mergeDealStages([...(options.data?.stageNames ?? []), ...knownStages], [], query.stage),
    setStage: (stage: string | undefined) => go({ ...query, page: 1, stage }),
    responsibles: options.data?.responsibles ?? [],
    setResponsible: (responsibleUserId: number | undefined) =>
      go({ ...query, page: 1, responsibleUserId }),
    setPeriod: ({ from, to }: { from?: string; to?: string }) =>
      go({ ...query, page: 1, openedFrom: from, openedTo: to }),
    setPage: (page: number) => go({ ...query, page }),
    emptyText: filtered ? 'Нічого не знайдено за цими фільтрами' : 'Угод немає',
    openId,
    openTitle: items?.find((deal) => deal.id === openId)?.title,
    open: (deal: Pick<DealSummary, 'id'>) => go(query, deal.id),
    create: () => go(query, newDeal),
    close: () => go(query, null),
    imports,
  };
}
