import { useGetMediaFileQuery } from '@admin/media/data-access';
import { useState } from 'react';

import { usePassportManualLink } from './use-passport-manual-link';

import type { SewingModelOption } from './use-sewing-model-options';
import type { MediaFile } from '@admin/media/model';

/**
 * Side panel of one library PDF (CAT-020 R-03, R-06): the PDF, its facts and the model that uses it; «Прив’язати до
 * моделі» switches it to the model picker, and a link reloads the usages.
 */
export function usePassportDrawer(onLinked: (message: string) => void) {
  const [file, setFile] = useState<MediaFile | null>(null);
  const [linking, setLinking] = useState(false);
  const [model, setModel] = useState<SewingModelOption | null>(null);
  // Usages change after a link from the report, so the panel always asks again.
  const detail = useGetMediaFileQuery(file?.id ?? 0, {
    skip: !file,
    refetchOnMountOrArgChange: true,
  });
  const manual = usePassportManualLink();

  async function submit() {
    if (!file || !model) return;
    if (await manual.link(file.id, model)) {
      setLinking(false);
      void detail.refetch();
      onLinked(`Паспорт «${file.fileName}» прив’язано до моделі.`);
    }
  }

  return {
    file: detail.currentData?.file ?? file,
    usages: detail.currentData?.usages ?? null,
    usagesError: detail.error ? 'Не вдалося перевірити, де використовується файл.' : null,
    linking,
    model,
    setModel,
    saving: file !== null && manual.pendingId === file.id,
    linkError: file ? (manual.errors.get(file.id) ?? null) : null,
    open: (next: MediaFile) => {
      setFile(next);
      setLinking(false);
      setModel(null);
    },
    /** The pencil of a row: the panel opens on the model picker. */
    openLinking: (next: MediaFile) => {
      setFile(next);
      setLinking(true);
      setModel(null);
    },
    startLinking: () => setLinking(true),
    stopLinking: () => setLinking(false),
    close: () => setFile(null),
    submit,
  };
}
