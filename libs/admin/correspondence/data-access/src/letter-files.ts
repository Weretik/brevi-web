import { apiClient, apiRequest } from '@admin/shared/api-client';

import type { LetterCard } from '@admin/correspondence/model';

/** A file of a letter, read from Gmail by the server; without a card it is a letter of the person's own mailbox. */
export function fetchLetterFile(
  id: string,
  partId: string,
  card: LetterCard | null,
): Promise<Blob> {
  return apiRequest(
    card
      ? apiClient.GET('/api/correspondence/letters/{id}/attachments/{partId}', {
          params: { path: { id, partId }, query: card },
          parseAs: 'blob',
        })
      : apiClient.GET('/api/correspondence/unsorted/{id}/attachments/{partId}', {
          params: { path: { id, partId } },
          parseAs: 'blob',
        }),
  );
}

/** Saves the file under its own name. */
export function saveLetterFile(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  try {
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.append(link);
    link.click();
    link.remove();
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
