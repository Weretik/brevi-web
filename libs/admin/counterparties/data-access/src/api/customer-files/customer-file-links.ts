import { appConfig } from '@admin/shared/config';

/**
 * The address that opens a client file in a new tab (a PDF or picture shows, anything else downloads) or, with
 * `download`, always saves it under its own name. The browser follows it with the session cookie, so a file over
 * 20 MB, which the API redirects to the CDN, opens the same way (CP-003 R-09).
 */
export function customerFileContentUrl(
  customerId: string,
  fileId: string,
  download = false,
): string {
  const path = `/api/counterparties/customers/${encodeURIComponent(customerId)}/files/${encodeURIComponent(fileId)}/content`;
  return `${appConfig.apiBaseUrl}${path}${download ? '?download=true' : ''}`;
}
