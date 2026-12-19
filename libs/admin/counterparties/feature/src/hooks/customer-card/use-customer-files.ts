import {
  useDeleteCustomerFileMutation,
  useGetCustomerFilesQuery,
  useUploadCustomerFileMutation,
} from '@admin/counterparties/data-access';
import { customerFileMaxBytes, formatFileSize } from '@admin/counterparties/model';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useState } from 'react';

import type { CustomerFile } from '@admin/counterparties/model';

/** A file that was not added, with the reason. */
export interface RefusedFile {
  readonly name: string;
  readonly reason: string;
}

const tooLarge = `Файл більший за ${formatFileSize(customerFileMaxBytes)}.`;

/**
 * «Файли» of a client card (CP-003): the list, adding several files one request each (the button is locked while
 * they go), and deleting one after a confirmation.
 */
export function useCustomerFiles(customerId: string) {
  const query = useGetCustomerFilesQuery(customerId);
  const [upload] = useUploadCustomerFileMutation();
  const [remove, removal] = useDeleteCustomerFileMutation();
  const [uploading, setUploading] = useState<string | null>(null);
  const [refused, setRefused] = useState<readonly RefusedFile[]>([]);
  const [deleting, setDeleting] = useState<CustomerFile | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const add = async (files: readonly File[]) => {
    if (uploading || files.length === 0) return;
    const failed: RefusedFile[] = [];
    for (const file of files) {
      if (file.size === 0) failed.push({ name: file.name, reason: 'Файл порожній.' });
      else if (file.size > customerFileMaxBytes) failed.push({ name: file.name, reason: tooLarge });
      else {
        setUploading(file.name);
        try {
          await upload({ customerId, file }).unwrap();
        } catch (error) {
          failed.push({
            name: file.name,
            reason: adminApiErrorMessage(error, 'Не вдалося додати файл.'),
          });
        }
      }
    }
    setUploading(null);
    setRefused(failed);
  };

  const confirmDelete = async () => {
    if (!deleting || removal.isLoading) return;
    try {
      await remove({ customerId, fileId: deleting.publicId }).unwrap();
      setDeleting(null);
      setDeleteError(null);
    } catch (error) {
      setDeleteError(adminApiErrorMessage(error, 'Не вдалося видалити файл.'));
    }
  };

  return {
    query,
    files: query.currentData,
    uploading,
    refused,
    clearRefused: () => setRefused([]),
    add,
    deleting,
    deleteError,
    deletePending: removal.isLoading,
    askDelete: (file: CustomerFile) => {
      setDeleteError(null);
      setDeleting(file);
    },
    cancelDelete: () => setDeleting(null),
    confirmDelete,
  };
}
