import { useListLeadsQuery } from '@admin/leads/data-access';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useDeferredValue, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import type { LeadScope, LeadSource } from '@admin/leads/model';
import type { GridPaginationModel } from '@mui/x-data-grid';

const scopeParams: Readonly<Record<string, LeadScope>> = { free: 'Free', mine: 'Mine', all: 'All' };

/** `?scope=free|mine|all`; without it a manager starts on the free leads, a read-only viewer on all. */
export const leadScopeOf = (value: string | null, fallback: LeadScope): LeadScope =>
  scopeParams[value ?? ''] ?? fallback;

/** «Ліди»: search, «Вільні / Мої / Усі», the source and the server page. */
export function useLeadsList(fallbackScope: LeadScope) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearchText] = useState('');
  const [source, setSourceValue] = useState<LeadSource | null>(null);
  const [pagination, setPagination] = useState<GridPaginationModel>({ page: 0, pageSize: 50 });
  const deferredSearch = useDeferredValue(search);
  const scope = leadScopeOf(searchParams.get('scope'), fallbackScope);
  const firstPage = () => setPagination((current) => ({ ...current, page: 0 }));

  const query = useListLeadsQuery({
    search: deferredSearch,
    scope,
    source,
    category: null,
    page: pagination.page + 1,
    pageSize: pagination.pageSize,
  });

  return {
    search,
    setSearch: (value: string) => {
      setSearchText(value);
      firstPage();
    },
    scope,
    setScope: (value: LeadScope) => {
      setSearchParams(
        (current) => {
          const params = new URLSearchParams(current);
          params.set('scope', value.toLowerCase());
          return params;
        },
        { replace: true },
      );
      firstPage();
    },
    source,
    setSource: (value: LeadSource | null) => {
      setSourceValue(value);
      firstPage();
    },
    pagination,
    setPagination,
    page: query.data,
    loading: query.isFetching,
    error: query.isError ? adminApiErrorMessage(query.error, 'Не вдалося завантажити ліди.') : null,
    retry: () => void query.refetch(),
    narrowed: Boolean(deferredSearch.trim()) || source !== null,
  };
}

export type LeadsList = ReturnType<typeof useLeadsList>;
