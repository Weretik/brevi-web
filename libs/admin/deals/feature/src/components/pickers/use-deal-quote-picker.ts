import { useGetQuoteQuery, useListQuotesQuery } from '@admin/quotes/data-access';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useState } from 'react';

import type { DealProductChoice } from '@admin/deals/model';

/** A product of the chosen КП that can be ticked. */
export interface DealQuoteRow extends DealProductChoice {
  id: number;
}

/**
 * «Додати з КП» (правка 24): the saved КП «під запит» of this client, then the ticked products of
 * one of them. Only the name and the code are taken: the КП is not changed.
 */
export function useDealQuotePicker(customerId: string) {
  const [quoteId, setQuoteId] = useState<number | null>(null);
  const [ticked, setTicked] = useState<ReadonlySet<number>>(new Set());
  const list = useListQuotesQuery({
    search: '',
    responsibleUserId: null,
    page: 1,
    pageSize: 50,
    customerPublicId: customerId,
  });
  const quote = useGetQuoteQuery(quoteId ?? 0, { skip: quoteId === null });
  const quotes = list.data?.items.filter((item) => item.kind === 'Request') ?? [];
  const rows: DealQuoteRow[] =
    quote.currentData?.items.map((item) => ({ id: item.id, name: item.name, code: item.code })) ??
    [];
  const failed = list.isError ? list.error : quote.isError ? quote.error : null;

  return {
    quotes,
    quoteId,
    choose: (id: number | null) => {
      setQuoteId(id);
      setTicked(new Set());
    },
    rows,
    ticked,
    toggle: (id: number) =>
      setTicked((current) => {
        const next = new Set(current);
        if (!next.delete(id)) next.add(id);
        return next;
      }),
    picked: () => rows.filter((row) => ticked.has(row.id)),
    loading: list.isFetching || quote.isFetching,
    error: failed ? adminApiErrorMessage(failed, 'Не вдалося завантажити КП клієнта.') : null,
  };
}
