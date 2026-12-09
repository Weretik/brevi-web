import { useAttachSewingPassportMutation } from '@admin/products/data-access';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useRef, useState } from 'react';

import { sewingModelLabel } from './use-sewing-model-options';

import type { SewingModelOption } from './use-sewing-model-options';

/**
 * Links a library PDF to a chosen sewing model by hand (CAT-020 R-06): `PUT …/passport`, which also replaces another
 * passport of that model. One link at a time; each file remembers its model or its error.
 */
export function usePassportManualLink(onLinked?: (mediaFileId: number) => void) {
  const [attach] = useAttachSewingPassportMutation();
  const [pendingId, setPendingId] = useState<number | null>(null);
  const [linked, setLinked] = useState<ReadonlyMap<number, string>>(new Map());
  const [errors, setErrors] = useState<ReadonlyMap<number, string>>(new Map());
  const running = useRef(false);

  const put = <T>(map: ReadonlyMap<number, T>, id: number, value: T | null) => {
    const next = new Map(map);
    if (value === null) next.delete(id);
    else next.set(id, value);
    return next;
  };

  async function link(mediaFileId: number, model: SewingModelOption): Promise<boolean> {
    if (running.current) return false;
    running.current = true;
    setPendingId(mediaFileId);
    setErrors((current) => put(current, mediaFileId, null));
    try {
      await attach({ productId: model.id, mediaFileId }).unwrap();
      setLinked((current) => put(current, mediaFileId, sewingModelLabel(model)));
      onLinked?.(mediaFileId);
      return true;
    } catch (cause) {
      const message = adminApiErrorMessage(cause, 'Не вдалося прив’язати паспорт.');
      setErrors((current) => put(current, mediaFileId, message));
      return false;
    } finally {
      running.current = false;
      setPendingId(null);
    }
  }

  return { pendingId, linked, errors, link };
}
