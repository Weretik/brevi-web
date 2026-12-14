import { useDeleteDealMutation, useGetDealLinksQuery } from '@admin/deals/data-access';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useState } from 'react';

import type { DealDetail } from '@admin/deals/model';

/**
 * «Видалити» a deal (DEAL-003 D4): the dialog first reads the records other modules link to the
 * deal, so it can warn; the delete sends the card's version and a stale one shows the server text.
 */
export function useDealDelete(deal: DealDetail | null, onDeleted: () => void) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const links = useGetDealLinksQuery(deal?.id ?? '', { skip: !open || !deal });
  const [deleteDeal, state] = useDeleteDealMutation();

  async function confirm() {
    if (!deal) return;
    setError(null);
    try {
      await deleteDeal({ id: deal.id, version: deal.version }).unwrap();
      setOpen(false);
      onDeleted();
    } catch (cause) {
      setError(adminApiErrorMessage(cause, 'Не вдалося видалити угоду. Спробуйте ще раз.'));
    }
  }

  return {
    open,
    links: links.data ?? [],
    checking: links.isFetching,
    linksError: links.isError
      ? adminApiErrorMessage(links.error, 'Не вдалося перевірити прив’язані записи.')
      : null,
    deleting: state.isLoading,
    error,
    start: () => {
      setError(null);
      setOpen(true);
    },
    cancel: () => setOpen(false),
    confirm,
  };
}

export type DealDelete = ReturnType<typeof useDealDelete>;
