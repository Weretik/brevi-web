import { useUploadMediaFileMutation } from '@admin/media/data-access';
import { validateMediaDocumentUpload } from '@admin/media/model';
import {
  useAttachSewingPassportMutation,
  useGetSewingPassportQuery,
  useRemoveSewingPassportMutation,
} from '@admin/products/data-access';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { usePageRights } from '@admin/shared/ui';
import { useRef, useState } from 'react';

/**
 * Tab «Паспорт» of a sewing card (CAT-020 R-07): the passport, «Завантажити»/«Замінити файл» (upload a PDF into the
 * library, then attach it) and «Видалити» (remove the link after a confirmation; the PDF stays). One change at a time.
 * Rights (R-09): upload and replace need «Товари» edit and «Фото» create, removal needs «Товари» delete.
 */
export function useSewingPassport(productId: number) {
  const query = useGetSewingPassportQuery(productId);
  const [uploadFile] = useUploadMediaFileMutation();
  const [attach] = useAttachSewingPassportMutation();
  const [remove] = useRemoveSewingPassportMutation();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [viewing, setViewing] = useState(false);
  const running = useRef(false);
  const { can, canEdit, canDelete } = usePageRights();

  async function once(work: () => Promise<void>, failure: string) {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setMessage(null);
    try {
      await work();
    } catch (cause) {
      setMessage(adminApiErrorMessage(cause, failure));
    } finally {
      running.current = false;
      setBusy(false);
    }
  }

  function upload(file: File) {
    const invalid = validateMediaDocumentUpload(file);
    if (invalid) {
      setMessage(invalid);
      return;
    }
    void once(async () => {
      const uploaded = await uploadFile({ file, folderId: null }).unwrap();
      await attach({ productId, mediaFileId: uploaded.id }).unwrap();
      setViewing(false);
    }, 'Не вдалося завантажити паспорт.');
  }

  function confirmRemove() {
    void once(async () => {
      await remove(productId).unwrap();
      setConfirming(false);
      setViewing(false);
    }, 'Не вдалося прибрати паспорт.');
  }

  return {
    passport: query.data ?? null,
    loading: query.isLoading,
    error: query.error
      ? adminApiErrorMessage(query.error, 'Не вдалося завантажити паспорт.')
      : null,
    reload: () => void query.refetch(),
    canUpload: canEdit && can('create', 'media'),
    canRemove: canDelete,
    busy,
    message,
    clearMessage: () => setMessage(null),
    viewing,
    toggleViewing: () => setViewing((value) => !value),
    confirming,
    askRemove: () => setConfirming(true),
    cancelRemove: () => setConfirming(false),
    confirmRemove,
    upload,
  };
}
