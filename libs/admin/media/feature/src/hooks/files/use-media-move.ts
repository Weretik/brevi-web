import { useMoveMediaFilesMutation } from '@admin/media/data-access';
import { useSavedNotice } from '@admin/references/ui';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useState } from 'react';

/** «Перемістити» for selected photos: the side panel asks only for the target folder. */
export function useMediaMove(onDone: () => void) {
  const [moveMediaFiles, moveState] = useMoveMediaFilesMutation();
  const [fileIds, setFileIds] = useState<readonly number[] | null>(null);
  const [folderId, setFolderId] = useState<number | null>(null);
  /** Where the photos went; the same folder is not offered again. */
  const [movedTo, setMovedTo] = useState<number | null | undefined>(undefined);
  const { notice, showNotice, clearNotice } = useSavedNotice();
  const [error, setError] = useState<string | null>(null);

  async function submit(): Promise<boolean> {
    if (!fileIds) return false;
    setError(null);
    try {
      await moveMediaFiles({ fileIds: [...fileIds], folderId }).unwrap();
      setMovedTo(folderId);
      showNotice(`Переміщено фото: ${fileIds.length}.`);
      onDone();
      return true;
    } catch (cause) {
      setError(adminApiErrorMessage(cause, 'Не вдалося перемістити фото.'));
      return false;
    }
  }

  return {
    fileIds,
    folderId,
    error,
    notice,
    moved: movedTo === folderId,
    saving: moveState.isLoading,
    open: (ids: readonly number[], initialFolderId: number | null) => {
      setError(null);
      setMovedTo(undefined);
      clearNotice();
      setFolderId(initialFolderId);
      setFileIds(ids);
    },
    close: () => setFileIds(null),
    setFolderId,
    submit,
  };
}
