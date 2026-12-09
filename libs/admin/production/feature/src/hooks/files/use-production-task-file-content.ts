import { fetchProductionTaskFileContent } from '@admin/production/data-access';
import { isAdminApiError } from '@admin/shared/api-client';
import { useCallback, useEffect, useState } from 'react';

import type { ProductionTaskFile } from '@admin/production/model';

interface Shown {
  url: string | null;
  error: string | null;
}

function messageOf(cause: unknown): string {
  if (isAdminApiError(cause) && cause.code === 'Forbidden') return 'Немає доступу до файлу.';
  if (isAdminApiError(cause) && cause.code === 'NotFound') return 'Файл не знайдено в завданні.';
  return 'Не вдалося відкрити файл.';
}

/**
 * The bytes of a task's PDF or picture as an object URL for the viewer, read through the API with the session (the CDN
 * sends no CORS headers). Nothing is read for a file the viewer can't show. The URL is revoked when the file changes.
 */
export function useProductionTaskFileContent(file: ProductionTaskFile | null) {
  const [shown, setShown] = useState<Shown>({ url: null, error: null });
  const [attempt, setAttempt] = useState(0);
  const id = file?.isViewable ? file.id : null;
  const type = file?.contentType ?? '';

  useEffect(() => {
    if (id === null) return;
    let url: string | null = null;
    let active = true;
    setShown({ url: null, error: null });
    fetchProductionTaskFileContent(id).then(
      (blob) => {
        if (!active) return;
        url = URL.createObjectURL(new Blob([blob], { type }));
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
  }, [id, type, attempt]);

  const name = file?.name ?? '';
  const download = useCallback(() => {
    if (!shown.url) return;
    const link = document.createElement('a');
    link.href = shown.url;
    link.download = name;
    link.click();
  }, [shown.url, name]);

  return {
    url: shown.url,
    error: shown.error,
    loading: id !== null && !shown.url && !shown.error,
    retry: () => setAttempt((value) => value + 1),
    download,
  };
}
