import { createContext, useCallback, useContext, useMemo, useRef } from 'react';

import type { ReactNode } from 'react';

/** How an inline form tells the page about itself; `null` changes means the form is closed. */
export interface InlineEditorHost {
  report: (formId: string, dirty: boolean | null) => void;
}

export interface InlineEditorsState {
  open: boolean;
  dirty: boolean;
}

const InlineEditorsContext = createContext<InlineEditorHost | null>(null);

/** The page that draws its editors in place, or null when an editor is a side panel. */
export const useInlineEditorHost = () => useContext(InlineEditorsContext);

/**
 * Every `ReferenceEditorDrawer` below is drawn as a block in its place instead of a side panel. `onChange`
 * says whether a form is open and has unsaved changes, so the page can ask before it closes one.
 */
export function InlineEditors({
  onChange,
  children,
}: {
  onChange: (state: InlineEditorsState) => void;
  children: ReactNode;
}) {
  const forms = useRef(new Map<string, boolean>());
  const report = useCallback(
    (formId: string, dirty: boolean | null) => {
      if (dirty === null) forms.current.delete(formId);
      else forms.current.set(formId, dirty);
      onChange({
        open: forms.current.size > 0,
        dirty: [...forms.current.values()].some(Boolean),
      });
    },
    [onChange],
  );
  const host = useMemo(() => ({ report }), [report]);
  return <InlineEditorsContext.Provider value={host}>{children}</InlineEditorsContext.Provider>;
}

/** A side panel opened from inside an inline form is a side panel again. */
export function SidePanelEditors({ children }: { children: ReactNode }) {
  return <InlineEditorsContext.Provider value={null}>{children}</InlineEditorsContext.Provider>;
}
