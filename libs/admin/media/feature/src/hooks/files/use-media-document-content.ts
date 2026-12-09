import { fetchMediaFileContent } from '@admin/media/data-access';
import { isAdminApiError } from '@admin/shared/api-client';
import { useCallback, useEffect, useState } from 'react';

interface Shown {
  url: string | null;
  error: string | null;
}

function messageOf(cause: unknown): string {
  if (isAdminApiError(cause) && cause.code === 'Forbidden') return 'Немає доступу до файлу.';
  if (isAdminApiError(cause) && cause.code === 'NotFound') return 'Файл не знайдено в бібліотеці.';
  return 'Не вдалося відкрити PDF.';
}

/**
 * The bytes of a library PDF as an object URL for the viewer (CAT-020 D-01), read through the API with the session.
 * The URL is revoked when the file changes or the viewer closes; `download` saves the file under its name.
 */
export function useMediaDocumentContent(fileId: number | null, fileName: string) {
  const [shown, setShown] = useState<Shown>({ url: null, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (fileId === null) return;
    let url: string | null = null;
    let active = true;
    setShown({ url: null, error: null });
    fetchMediaFileContent(fileId).then(
      (blob) => {
        if (!active) return;
        url = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
        setShown({ url, error: null });
      },
      (cause: unknown) => {
        if (active) setShown({ url: null, error: messageOf(cause) });
      },
    );
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [fileId, attempt]);

  const download = useCallback(() => {
    if (!shown.url) return;
    const link = document.createElement('a');
    link.href = shown.url;
    link.download = fileName;
    link.click();
  }, [shown.url, fileName]);

  return {
    url: shown.url,
    error: shown.error,
    loading: fileId !== null && !shown.url && !shown.error,
    retry: () => setAttempt((value) => value + 1),
    download,
  };
}
