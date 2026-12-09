import { useUploadMediaFileMutation } from '@admin/media/data-access';
import { validateMediaUpload } from '@admin/media/model';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useState } from 'react';

import {
  RATE_LIMIT_RETRIES,
  isRateLimited,
  rateLimitWaitMs,
  waitMs,
} from '../../model/upload-rate-limit';

import type { UploadedMediaFile } from '@admin/media/model';
import type { MediaUploadFailure } from '@admin/media/ui';

export interface MediaUploadResult {
  total: number;
  uploaded: number;
  /** Of the uploaded files, the PDFs that replaced a document of the same name (CAT-020 R-14). */
  replaced: number;
  failures: MediaUploadFailure[];
  /** Files the backend accepted, in upload order. */
  files: UploadedMediaFile[];
}

type UploadCheck = (file: Pick<File, 'type' | 'size'>) => string | null;

const idle = { total: 0, done: 0, active: false, waiting: false };

/**
 * Uploads several files one after another into a folder and reports what did not go through. Photos by default;
 * passports pass the PDF check (CAT-020 D-04). A file that fails the check is not sent. When the server's upload
 * limit answers 429, the queue waits (`waiting`) and sends the same file again; any other error fails the file.
 */
export function useMediaUploadQueue(
  check: UploadCheck = validateMediaUpload,
  failure = 'Не вдалося завантажити фото.',
) {
  const [uploadMediaFile] = useUploadMediaFileMutation();
  const [progress, setProgress] = useState(idle);

  async function send(file: File, folderId: number | null): Promise<UploadedMediaFile> {
    for (let attempt = 0; ; attempt++) {
      try {
        return await uploadMediaFile({ file, folderId }).unwrap();
      } catch (cause) {
        if (!isRateLimited(cause) || attempt >= RATE_LIMIT_RETRIES) throw cause;
        setProgress((current) => ({ ...current, waiting: true }));
        await waitMs(rateLimitWaitMs(cause, attempt));
        setProgress((current) => ({ ...current, waiting: false }));
      }
    }
  }

  async function upload(
    files: readonly File[],
    folderId: number | null,
  ): Promise<MediaUploadResult | null> {
    if (files.length === 0 || progress.active) return null;
    setProgress({ ...idle, total: files.length, active: true });
    const failures: MediaUploadFailure[] = [];
    const uploaded: UploadedMediaFile[] = [];
    for (const file of files) {
      const invalid = check(file);
      if (invalid) failures.push({ fileName: file.name, message: invalid });
      else {
        try {
          uploaded.push(await send(file, folderId));
        } catch (cause) {
          failures.push({
            fileName: file.name,
            message: adminApiErrorMessage(cause, failure),
          });
        }
      }
      setProgress((current) => ({ ...current, done: current.done + 1 }));
    }
    setProgress(idle);
    return {
      total: files.length,
      uploaded: uploaded.length,
      replaced: uploaded.filter((file) => file.replaced).length,
      failures,
      files: uploaded,
    };
  }

  return { ...progress, upload };
}
