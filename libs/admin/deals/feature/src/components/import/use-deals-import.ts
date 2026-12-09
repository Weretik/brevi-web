import { useImportDealsFromKeepinCrmMutation } from '@admin/deals/data-access';
import { describeDealsImport } from '@admin/deals/model';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useRef, useState } from 'react';

export interface DealsImportNotice {
  text: string;
  ok: boolean;
}

/**
 * «Оновити з KeepinCRM» (R-06 of the backend): one import at a time from this page, the result line
 * after success (the list refreshes by its tag), the server's own text on 409 or 503.
 */
export function useDealsImport() {
  const [importDeals, state] = useImportDealsFromKeepinCrmMutation();
  // The mutation state changes a render later; the ref stops a second click before that.
  const running = useRef(false);
  const [notice, setNotice] = useState<DealsImportNotice | null>(null);

  async function run() {
    if (running.current) return;
    running.current = true;
    setNotice(null);
    try {
      setNotice({ text: describeDealsImport(await importDeals().unwrap()), ok: true });
    } catch (error) {
      setNotice({ text: adminApiErrorMessage(error, 'Не вдалося оновити угоди.'), ok: false });
    } finally {
      running.current = false;
    }
  }

  return { run, pending: state.isLoading, notice, closeNotice: () => setNotice(null) };
}
