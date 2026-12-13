import { useUploadProductionOrderFileMutation } from '@admin/production/data-access';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useState } from 'react';

import type { PendingUpload, ProductionOrder } from '@admin/production/model';

export interface CreateUpload extends PendingUpload {
  status: 'pending' | 'uploading' | 'done' | 'failed';
  error?: string;
}

/**
 * The files picked in the create form, uploaded one by one once the order exists. A failed file
 * does not undo the order: it stays in the list and can be retried.
 */
export function useProductionOrderCreateUploads() {
  const [order, setOrder] = useState<ProductionOrder | null>(null);
  const [uploads, setUploads] = useState<CreateUpload[]>([]);
  const [running, setRunning] = useState(false);
  const [upload] = useUploadProductionOrderFileMutation();

  const patch = (key: string, next: Partial<CreateUpload>) =>
    setUploads((list) => list.map((x) => (x.key === key ? { ...x, ...next } : x)));

  /** Uploads what is not done yet; true when every file of the order is uploaded. */
  async function run(target: ProductionOrder, list: readonly CreateUpload[]): Promise<boolean> {
    setRunning(true);
    let failed = 0;
    for (const entry of list.filter((x) => x.status !== 'done')) {
      patch(entry.key, { status: 'uploading', error: undefined });
      const itemId = entry.itemIndex === null ? null : (target.items[entry.itemIndex]?.id ?? null);
      try {
        await upload({ id: target.id, itemId, kind: entry.kind, file: entry.file }).unwrap();
        patch(entry.key, { status: 'done' });
      } catch (error) {
        failed += 1;
        patch(entry.key, {
          status: 'failed',
          error: adminApiErrorMessage(error, 'Не вдалося завантажити файл.'),
        });
      }
    }
    setRunning(false);
    return failed === 0;
  }

  async function start(created: ProductionOrder, plan: readonly PendingUpload[]) {
    const list = plan.map((x): CreateUpload => ({ ...x, status: 'pending' }));
    setOrder(created);
    setUploads(list);
    return list.length === 0 ? true : run(created, list);
  }

  return {
    order,
    uploads,
    running,
    start,
    retry: () => (order ? run(order, uploads) : Promise.resolve(false)),
  };
}
