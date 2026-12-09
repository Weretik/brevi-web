import { useUploadMediaFileMutation } from '@admin/media/data-access';
import { validateMediaUpload } from '@admin/media/model';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useState } from 'react';

import type { MediaFile } from '@admin/media/model';
import type { MediaUploadFailure } from '@admin/media/ui';

export interface MediaUploadResult {
  total: number;
  uploaded: number;
  failures: MediaUploadFailure[];
  /** Files the backend accepted, in upload order. */
  files: MediaFile[];
}

type UploadCheck = (file: Pick<File, 'type' | 'size'>) => string | null;

/**
 * Uploads several files one after another into a folder and reports what did not go through. Photos by default;
 * passports pass the PDF check (CAT-020 D-04). A file that fails the check is not sent.
 */
export function useMediaUploadQueue(
  check: UploadCheck = validateMediaUpload,
  failure = 'Не вдалося завантажити фото.',
) {
  const [uploadMediaFile] = useUploadMediaFileMutation();
  const [progress, setProgress] = useState({ total: 0, done: 0, active: false });

  async function upload(
    files: readonly File[],
    folderId: number | null,
  ): Promise<MediaUploadResult | null> {
    if (files.length === 0 || progress.active) return null;
    setProgress({ total: files.length, done: 0, active: true });
    const failures: MediaUploadFailure[] = [];
    const uploaded: MediaFile[] = [];
    for (const file of files) {
      const invalid = check(file);
      if (invalid) failures.push({ fileName: file.name, message: invalid });
      else {
        try {
          uploaded.push(await uploadMediaFile({ file, folderId }).unwrap());
        } catch (cause) {
          failures.push({
            fileName: file.name,
            message: adminApiErrorMessage(cause, failure),
          });
        }
      }
      setProgress((current) => ({ ...current, done: current.done + 1 }));
    }
    setProgress({ total: 0, done: 0, active: false });
    return { total: files.length, uploaded: uploaded.length, failures, files: uploaded };
  }

  return { ...progress, upload };
}
