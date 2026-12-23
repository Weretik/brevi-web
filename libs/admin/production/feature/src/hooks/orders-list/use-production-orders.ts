import {
  useGetProductionOrderFilterOptionsQuery,
  useGetProductionOrdersQuery,
} from '@admin/production/data-access';
import {
  PRODUCTION_DUE_SOON_DAYS,
  emptyProductionOrderFilters,
  todayIso,
} from '@admin/production/model';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useState } from 'react';

import { useDebouncedValue } from '../requests/use-debounced-value';

import type {
  ProductionOrderFilterField,
  ProductionOrderFilterValues,
  ProductionOrderListQuery,
  ProductionOrderSort,
  ProductionOrderStatus,
  ProductionStage,
} from '@admin/production/model';
import type { GridPaginationModel } from '@mui/x-data-grid';

const addDays = (today: string, days: number) => {
  const date = new Date(`${today}T00:00:00`);
  date.setDate(date.getDate() + days);
  return todayIso(date);
};

/** «Прострочені»: due before today; «Термін горить»: also due today or within three days. */
export type ProductionOrderUrgency = 'overdue' | 'dueSoon';

/** What the person has chosen on the list; the page keeps it in the history entry for «Назад». */
export interface ProductionOrdersSelectionState {
  search: string;
  status: ProductionOrderStatus | null;
  urgency: ProductionOrderUrgency | null;
  sort: ProductionOrderSort;
  manager: string | null;
  stage: ProductionStage | null;
  filters: ProductionOrderFilterValues;
  pagination: GridPaginationModel;
}

const firstSelection: ProductionOrdersSelectionState = {
  search: '',
  status: 'New',
  urgency: null,
  sort: 'due',
  manager: null,
  stage: null,
  filters: emptyProductionOrderFilters,
  pagination: { page: 0, pageSize: 50 },
};

/**
 * «Виробничі завдання» list: search, status, «Прострочені» / «Термін горить», manager, stage and «Фільтри» (client,
 * period, model, fabric, colour, season), server sort and pages. It opens on «Нові», nearest due date first, or on
 * the `initial` selection.
 */
export function useProductionOrders(initial: ProductionOrdersSelectionState = firstSelection) {
  const today = todayIso();
  const [search, setSearchValue] = useState(initial.search);
  const [status, setStatusValue] = useState(initial.status);
  const [urgency, setUrgencyValue] = useState(initial.urgency);
  const [sort, setSortValue] = useState(initial.sort);
  const [manager, setManagerValue] = useState(initial.manager);
  const [stage, setStageValue] = useState(initial.stage);
  const [filters, setFiltersValue] = useState(initial.filters);
  const [pagination, setPagination] = useState(initial.pagination);
  const debouncedSearch = useDebouncedValue(search);

  const query: ProductionOrderListQuery = {
    search: debouncedSearch,
    // An overdue order is a «Нове» one whose nearest due date is already behind.
    status: urgency ? 'New' : status,
    manager,
    dueTo:
      urgency === 'overdue'
        ? addDays(today, -1)
        : urgency === 'dueSoon'
          ? addDays(today, PRODUCTION_DUE_SOON_DAYS)
          : null,
    stage,
    // A period that ends before it starts is shown as an error and not sent.
    filters:
      filters.from && filters.to && filters.to < filters.from ? { ...filters, to: null } : filters,
    page: pagination.page + 1,
    pageSize: pagination.pageSize,
    sort,
  };
  const result = useGetProductionOrdersQuery(query);
  const options = useGetProductionOrderFilterOptionsQuery();
  const firstPage = () => setPagination((current) => ({ ...current, page: 0 }));

  const selection: ProductionOrdersSelectionState = {
    search,
    status,
    urgency,
    sort,
    manager,
    stage,
    filters,
    pagination,
  };

  return {
    today,
    selection,
    query,
    search,
    status,
    urgency,
    sort,
    manager,
    stage,
    filters,
    filterOptions: options.data ?? null,
    pagination,
    page: result.data ?? null,
    loading: result.isLoading || result.isFetching,
    error: result.error
      ? adminApiErrorMessage(result.error, 'Не вдалося завантажити завдання.')
      : null,
    reload: result.refetch,
    setPagination,
    setSearch: (value: string) => {
      setSearchValue(value);
      firstPage();
    },
    setStatus: (value: ProductionOrderStatus | null) => {
      setStatusValue(value);
      setUrgencyValue(null);
      // The «конвеєр» counts only «Нове» orders, so a stage does not stay on another status.
      if (value !== 'New') setStageValue(null);
      firstPage();
    },
    setUrgency: (value: ProductionOrderUrgency | null) => {
      setUrgencyValue(value);
      firstPage();
    },
    setSort: (value: ProductionOrderSort) => {
      setSortValue(value);
      firstPage();
    },
    setManager: (value: string | null) => {
      setManagerValue(value);
      firstPage();
    },
    setStage: (value: ProductionStage | null) => {
      setStageValue(value);
      // A stage of the «конвеєр» is a stage of «Нове» orders.
      if (value) setStatusValue('New');
      firstPage();
    },
    setFilter: (field: ProductionOrderFilterField, value: string | null) => {
      setFiltersValue((current) => ({ ...current, [field]: value }));
      firstPage();
    },
    /** «Скинути» of «Фільтри»: the panel's fields and the manager. */
    resetFilters: () => {
      setFiltersValue(emptyProductionOrderFilters);
      setManagerValue(null);
      firstPage();
    },
  };
}
