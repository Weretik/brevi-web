import { apiClient, apiRequest } from '@admin/shared/api-client';

/**
 * The bytes of a library PDF (CAT-020 R-03). The CDN sends no CORS headers, so the Admin reads the document through
 * the API with the session.
 */
export function fetchMediaFileContent(id: number): Promise<Blob> {
  return apiRequest(
    apiClient.GET('/api/media/files/{id}/content', { params: { path: { id } }, parseAs: 'blob' }),
  );
}
