import { useEffect, useState } from 'react';

import type { InlineEditorHost } from './inline-editors';
import type { SavedNotice } from '../drawer/use-saved-notice';

/**
 * Tells the page that an inline form is open and whether it has changes since its last save (a new `notice`).
 * Returns the function to call on a change.
 */
export function useUnsavedReport(
  host: InlineEditorHost,
  formId: string,
  notice: SavedNotice | null,
) {
  const [changedAfter, setChangedAfter] = useState<number | null>(null);
  const saves = notice?.id ?? 0;
  const dirty = changedAfter === saves;
  useEffect(() => {
    host.report(formId, dirty);
  }, [host, formId, dirty]);
  useEffect(() => () => host.report(formId, null), [host, formId]);
  return () => setChangedAfter(saves);
}
