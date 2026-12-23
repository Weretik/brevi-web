import { useCallback, useEffect, useRef, useState } from 'react';
import { useBlocker } from 'react-router-dom';

import type { InlineEditorsState } from '@admin/references/ui';

/**
 * «Не зберігати зміни?» of the item forms: another item, tab or form waits in `run` for the answer, and leaving
 * the page waits in the router. `onDiscard` closes the open forms before the action goes on.
 */
export function useUnsavedChanges(onDiscard: () => void) {
  const forms = useRef<InlineEditorsState>({ open: false, dirty: false });
  const [waiting, setWaiting] = useState<{ run: () => void } | null>(null);
  const [discards, setDiscards] = useState(0);
  const blocker = useBlocker(() => forms.current.dirty);
  const onFormsChange = useCallback((state: InlineEditorsState) => {
    forms.current = state;
  }, []);

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (forms.current.dirty) event.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, []);

  function go(action: () => void) {
    onDiscard();
    action();
  }

  return {
    onFormsChange,
    /** A form is open, so its own notice already says it is saved. */
    formOpen: () => forms.current.open,
    /** Grows with every «Не зберігати»: the key that empties the forms a tab opened by itself. */
    discards,
    asking: waiting !== null || blocker.state === 'blocked',
    /** Closes the open forms and goes on, after a question when something is not saved. */
    run: (action: () => void) => {
      if (forms.current.dirty) setWaiting({ run: action });
      else go(action);
    },
    stay: () => {
      setWaiting(null);
      if (blocker.state === 'blocked') blocker.reset();
    },
    discard: () => {
      const action = waiting?.run;
      setWaiting(null);
      setDiscards((count) => count + 1);
      forms.current = { open: false, dirty: false };
      go(() => {
        action?.();
        if (blocker.state === 'blocked') blocker.proceed();
      });
    },
  };
}
