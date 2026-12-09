import { usePageRights } from '@admin/shared/ui';
import { useEffect } from 'react';

import { usePassportBulkUpload } from './use-passport-bulk-upload';
import { usePassportDrawer } from './use-passport-drawer';
import { usePassportList, PASSPORT_PAGE_SIZE } from './use-passport-list';
import { useMediaLibraryUrlState } from '../../state/media-library-url-state';
import { useFileDrop } from '../files/use-file-drop';
import { useMediaFileDeletion } from '../files/use-media-file-deletion';
import { useMediaToasts } from '../library/use-media-toasts';

/**
 * «Паспорти моделей» (CAT-020): the PDF list in the URL (`?q=`, `?page=`), the side panel, the bulk drop with
 * auto-link and its report, and deletion. The page itself is `model-passports` (view only); upload is `media` create,
 * delete `media` delete, any link `products` edit (R-09, R-15).
 */
export function useMediaPassportsPage() {
  const { state, update } = useMediaLibraryUrlState();
  const { can } = usePageRights();
  const canCreate = can('create', 'media');
  const canDelete = can('delete', 'media');
  const canLink = can('edit', 'products');
  const toasts = useMediaToasts();
  const list = usePassportList(state);
  const bulk = usePassportBulkUpload(canLink);
  const drawer = usePassportDrawer((message) => toasts.show(message, 'success'));
  const deletion = useMediaFileDeletion(
    (message) => {
      drawer.close();
      toasts.show(message);
    },
    {
      one: 'Паспорт видалено.',
      many: 'Видалено паспортів',
      failure: 'Не вдалося видалити паспорт.',
    },
  );

  // A page past the end (after deleting the last passports) goes back to the last page.
  const lastPage = list.loading ? null : Math.max(1, Math.ceil(list.total / PASSPORT_PAGE_SIZE));
  useEffect(() => {
    if (lastPage !== null && state.page > lastPage) update({ page: lastPage });
  }, [lastPage, state.page, update]);

  async function uploadFiles(files: File[]) {
    if (bulk.active) {
      toasts.show('Зачекайте, попереднє завантаження ще триває.', 'warning');
      return;
    }
    await bulk.upload(files);
  }
  const drop = useFileDrop((files) => void uploadFiles(files), canCreate);

  return {
    state,
    search: (value: string) => update({ search: value }),
    pagination: { page: state.page - 1, pageSize: PASSPORT_PAGE_SIZE },
    setPage: (page: number) => update({ page: page + 1 }),
    canCreate,
    canDelete,
    canLink,
    toasts,
    list,
    bulk,
    drawer,
    deletion,
    drop,
    uploadFiles,
  };
}

/** What the tab and its parts read. */
export type MediaPassportsPageState = ReturnType<typeof useMediaPassportsPage>;
