import { useDeleteMediaFileMutation } from '@admin/media/data-access';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useState } from 'react';

interface DeletionTexts {
  one: string;
  /** Followed by «: N.». */
  many: string;
  failure: string;
}

const photoTexts: DeletionTexts = {
  one: 'Фото видалено.',
  many: 'Видалено фото',
  failure: 'Не вдалося видалити фото.',
};

/**
 * Deletes the chosen files one by one. A used photo or passport is refused by the server with the place that
 * uses it; such files stay and their messages are shown.
 */
export function useMediaFileDeletion(
  onDone: (message: string) => void,
  texts: DeletionTexts = photoTexts,
) {
  const [deleteMediaFile] = useDeleteMediaFileMutation();
  const [target, setTarget] = useState<readonly number[] | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirm(): Promise<readonly number[]> {
    if (!target) return [];
    setDeleting(true);
    setError(null);
    const deleted: number[] = [];
    const messages: string[] = [];
    for (const id of target) {
      try {
        await deleteMediaFile(id).unwrap();
        deleted.push(id);
      } catch (cause) {
        messages.push(adminApiErrorMessage(cause, texts.failure));
      }
    }
    setDeleting(false);
    if (messages.length > 0) {
      setTarget(target.filter((id) => !deleted.includes(id)));
      setError(
        deleted.length > 0
          ? `Видалено ${deleted.length}. ${[...new Set(messages)].join(' ')}`
          : [...new Set(messages)].join(' '),
      );
    } else {
      setTarget(null);
      onDone(deleted.length === 1 ? texts.one : `${texts.many}: ${deleted.length}.`);
    }
    return deleted;
  }

  return {
    target,
    deleting,
    error,
    request: (ids: readonly number[]) => {
      setError(null);
      setTarget(ids);
    },
    close: () => setTarget(null),
    confirm,
  };
}
