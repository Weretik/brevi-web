import { useSearchMediaFilesQuery } from '@admin/media/data-access';
import { adminApiErrorMessage } from '@admin/shared/api-client';

import { useDebouncedValue } from '../library/use-debounced-value';

import type { MediaLibraryUrlState } from '../../state/media-library-url-state';

export const PASSPORT_PAGE_SIZE = 50;

/** The PDF passports of the library (CAT-020 R-02): `kind=document` over every folder, searched by name. */
export function usePassportList(state: MediaLibraryUrlState) {
  const search = useDebouncedValue(state.search.trim());
  const query = useSearchMediaFilesQuery({
    kind: 'document',
    folderId: null,
    includeSubfolders: true,
    search,
    page: state.page,
    pageSize: PASSPORT_PAGE_SIZE,
  });
  const page = query.currentData;
  return {
    files: page?.items ?? [],
    total: page?.total ?? 0,
    searching: Boolean(search),
    loading: query.isLoading || (query.isFetching && !page),
    error: query.error
      ? adminApiErrorMessage(query.error, 'Не вдалося завантажити паспорти.')
      : null,
    reload: () => void query.refetch(),
  };
}
