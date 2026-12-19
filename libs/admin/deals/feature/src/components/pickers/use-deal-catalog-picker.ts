import { useSearchQuoteCatalogQuery } from '@admin/quotes/data-access';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useDeferredValue, useState } from 'react';

import type { DealProductChoice } from '@admin/deals/model';

export type DealCatalogKind = 'Sewing' | 'Ppe';

/** One product of the catalogue search: what the deal line takes and what helps to tell it apart. */
export interface DealCatalogRow extends DealProductChoice {
  id: number;
  season: string | null;
}

/**
 * «Додати з каталогу» (правка 24): the catalogue the КП editor searches, sewing models or PPE,
 * 20 at a time; only the name and the code are taken into the deal.
 */
export function useDealCatalogPicker() {
  const [kind, setKind] = useState<DealCatalogKind>('Sewing');
  const [search, setSearch] = useState('');
  const deferred = useDeferredValue(search.trim());
  const query = useSearchQuoteCatalogQuery({ kind, search: deferred, page: 1, pageSize: 20 });
  const rows: DealCatalogRow[] =
    query.data?.items.map((item) => ({
      id: item.productId,
      name: item.name,
      code: item.code,
      season: item.season,
    })) ?? [];
  return {
    kind,
    setKind,
    search,
    setSearch,
    rows,
    loading: query.isFetching,
    error: query.isError
      ? adminApiErrorMessage(query.error, 'Не вдалося завантажити каталог.')
      : null,
  };
}
