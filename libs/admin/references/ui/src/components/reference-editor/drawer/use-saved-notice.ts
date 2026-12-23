import { useCallback, useState } from 'react';

/** «Збережено» of a side panel that stays open; `id` is new for every save, so the same text shows again. */
export interface SavedNotice {
  id: number;
  text: string;
}

/**
 * The notice an editor hook gives to `ReferenceEditorDrawer` after each successful save. `initial` is for a panel
 * that opens on the record another panel has just created.
 */
export function useSavedNotice(initial?: string) {
  const [notice, setNotice] = useState<SavedNotice | null>(() =>
    initial ? { id: 1, text: initial } : null,
  );
  const showNotice = useCallback(
    (text: string) => setNotice((current) => ({ id: (current?.id ?? 0) + 1, text })),
    [],
  );
  const clearNotice = useCallback(() => setNotice(null), []);
  return { notice, showNotice, clearNotice };
}
