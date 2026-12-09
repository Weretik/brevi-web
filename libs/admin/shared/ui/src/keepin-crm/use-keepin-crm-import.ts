import { useRef, useState } from 'react';

export interface KeepinCrmImportNotice {
  text: string;
  ok: boolean;
}

interface Options<T> {
  /** Starts the import and resolves with its result (a mutation's `unwrap()`). */
  start: () => Promise<T>;
  /** The mutation's own pending flag, shown on the button. */
  pending: boolean;
  /** The result line after success. */
  describe: (result: T) => string;
  /** The text of a failure: the server's own text on 409 or 503. */
  describeError: (error: unknown) => string;
}

/**
 * «Оновити з KeepinCRM»: one import at a time from this page, the result line after success and
 * the failure text otherwise. The domain hook gives the mutation and its texts.
 */
export function useKeepinCrmImport<T>({ start, pending, describe, describeError }: Options<T>) {
  // The mutation state changes a render later; the ref stops a second click before that.
  const running = useRef(false);
  const [notice, setNotice] = useState<KeepinCrmImportNotice | null>(null);

  async function run() {
    if (running.current) return;
    running.current = true;
    setNotice(null);
    try {
      setNotice({ text: describe(await start()), ok: true });
    } catch (error) {
      setNotice({ text: describeError(error), ok: false });
    } finally {
      running.current = false;
    }
  }

  return { run, pending, notice, closeNotice: () => setNotice(null) };
}
