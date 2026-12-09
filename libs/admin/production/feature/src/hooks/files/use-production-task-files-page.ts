import { useGetProductionTaskFilesQuery } from '@admin/production/data-access';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useState } from 'react';

import { useDebouncedValue } from '../requests/use-debounced-value';

import type { ProductionTaskFile, ProductionTaskFileType } from '@admin/production/model';
import type { GridPaginationModel } from '@mui/x-data-grid';

/**
 * «Файли виробничих завдань»: search by file name or task number, «Фото» / «Документи», server pages, and the file open
 * in the side panel. Read-only: files are added and deleted in the task. A fresh list on every visit.
 */
export function useProductionTaskFilesPage() {
  const [search, setSearchValue] = useState('');
  const [type, setTypeValue] = useState<ProductionTaskFileType | null>(null);
  const [pagination, setPagination] = useState<GridPaginationModel>({ page: 0, pageSize: 50 });
  const [opened, setOpened] = useState<ProductionTaskFile | null>(null);
  const debouncedSearch = useDebouncedValue(search);
  const query = useGetProductionTaskFilesQuery(
    { search: debouncedSearch, type, page: pagination.page + 1, pageSize: pagination.pageSize },
    { refetchOnMountOrArgChange: true },
  );
  const firstPage = () => setPagination((current) => ({ ...current, page: 0 }));

  return {
    search,
    type,
    pagination,
    opened,
    page: query.data ?? null,
    searching: search !== '' || type !== null,
    loading: query.isLoading || query.isFetching,
    error: query.error
      ? adminApiErrorMessage(query.error, 'Не вдалося завантажити файли завдань.')
      : null,
    reload: query.refetch,
    setPagination,
    open: setOpened,
    close: () => setOpened(null),
    setSearch: (value: string) => {
      setSearchValue(value);
      firstPage();
    },
    setType: (value: ProductionTaskFileType | null) => {
      setTypeValue(value);
      firstPage();
    },
  };
}

export type ProductionTaskFilesPageState = ReturnType<typeof useProductionTaskFilesPage>;
