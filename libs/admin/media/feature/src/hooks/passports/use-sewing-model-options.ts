import { useListProductOverviewQuery } from '@admin/products/data-access';

import { useDebouncedValue } from '../library/use-debounced-value';

/** A sewing model to link a passport to. */
export interface SewingModelOption {
  id: number;
  code: string | null;
  name: string;
}

export const sewingModelLabel = (model: SewingModelOption) =>
  model.code ? `${model.code} · ${model.name}` : model.name;

/** Sewing models found by ID or name for the model picker (CAT-020 R-06), 20 at a time. */
export function useSewingModelOptions(search: string) {
  const term = useDebouncedValue(search.trim());
  const list = useListProductOverviewQuery({
    type: 'Sewing',
    search: term,
    section: null,
    withoutPrice: false,
    withoutPassport: false,
    active: null,
    sort: 'code',
    direction: 'asc',
    page: 1,
    pageSize: 20,
  });
  const options: SewingModelOption[] = (list.data?.items ?? []).map((item) => ({
    id: item.id,
    code: item.code,
    name: item.name,
  }));
  return { options, loading: list.isFetching };
}
