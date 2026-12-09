import { validateMediaDocumentUpload } from '@admin/media/model';
import { useAutoLinkSewingPassportsMutation } from '@admin/products/data-access';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useRef, useState } from 'react';

import { mergePassportLinkReports, passportLinkBatches } from '../../model/passport-link-batches';
import { useMediaUploadQueue } from '../files/use-media-upload-queue';

import type { MediaUploadFailure } from '@admin/media/ui';
import type { PassportLinkReport } from '@admin/products/model';

/** What one drop of passports did: files that did not upload, and what auto-link did with the rest. */
export interface PassportUploadReport {
  uploaded: number;
  /** Names of uploaded PDFs that replaced a passport of the same name; they keep its id and link (R-14). */
  replaced: string[];
  failures: MediaUploadFailure[];
  /** Null when nothing was linked: nothing uploaded, no right to link, or the request failed. */
  link: PassportLinkReport | null;
  /** The user may not edit «Товари», so the files stay unlinked. */
  linkSkipped: boolean;
  linkError: string | null;
}

/**
 * Bulk drop of passports (CAT-020 R-04, R-05): uploads the PDFs one by one without a folder (the server puts them into
 * «Паспорти моделей»), then links them by the article numbers in their names, at most 200 per request. A file the server
 * rate-limits is sent again after the wait; a PDF named like a stored passport replaces it, so a repeated drop links
 * nothing twice. One drop at a time: a second call while one runs returns false.
 */
export function usePassportBulkUpload(canLink: boolean) {
  const queue = useMediaUploadQueue(validateMediaDocumentUpload, 'Не вдалося завантажити файл.');
  const [autoLink] = useAutoLinkSewingPassportsMutation();
  const [linking, setLinking] = useState(false);
  const [report, setReport] = useState<PassportUploadReport | null>(null);
  const running = useRef(false);

  async function link(files: readonly { id: number; fileName: string }[]) {
    const reports: PassportLinkReport[] = [];
    for (const batch of passportLinkBatches(files)) reports.push(await autoLink(batch).unwrap());
    return mergePassportLinkReports(reports);
  }

  async function upload(files: readonly File[]): Promise<boolean> {
    if (running.current || files.length === 0) return false;
    running.current = true;
    try {
      const result = await queue.upload(files, null);
      if (!result) return false;
      const toLink = result.files.map(({ id, fileName }) => ({ id, fileName }));
      const next: PassportUploadReport = {
        uploaded: result.uploaded,
        replaced: [
          ...new Set(result.files.filter((file) => file.replaced).map((file) => file.fileName)),
        ],
        failures: result.failures,
        link: null,
        linkSkipped: !canLink && toLink.length > 0,
        linkError: null,
      };
      if (canLink && toLink.length > 0) {
        setLinking(true);
        try {
          next.link = await link(toLink);
        } catch (cause) {
          next.linkError = adminApiErrorMessage(cause, 'Не вдалося прив’язати паспорти.');
        } finally {
          setLinking(false);
        }
      }
      setReport(next);
      return true;
    } finally {
      running.current = false;
    }
  }

  return {
    total: queue.total,
    done: queue.done,
    waiting: queue.waiting,
    active: queue.active || linking,
    linking,
    report,
    upload,
    closeReport: () => setReport(null),
  };
}
