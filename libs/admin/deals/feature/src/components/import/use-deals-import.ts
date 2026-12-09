import { useImportDealsFromKeepinCrmMutation } from '@admin/deals/data-access';
import { describeDealsImport } from '@admin/deals/model';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useKeepinCrmImport } from '@admin/shared/ui';

/**
 * «Оновити з KeepinCRM» (R-06 of the backend): one import at a time from this page, the result line
 * after success (the list refreshes by its tag), the server's own text on 409 or 503.
 */
export function useDealsImport() {
  const [importDeals, state] = useImportDealsFromKeepinCrmMutation();
  return useKeepinCrmImport({
    start: () => importDeals().unwrap(),
    pending: state.isLoading,
    describe: describeDealsImport,
    describeError: (error) => adminApiErrorMessage(error, 'Не вдалося оновити угоди.'),
  });
}
