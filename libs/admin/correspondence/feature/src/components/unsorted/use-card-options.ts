import { useListCustomersQuery } from '@admin/counterparties/data-access';
import { useListLeadsQuery } from '@admin/leads/data-access';
import { useEffect, useState } from 'react';

import type { CardKind, LetterCardOption } from '@admin/correspondence/model';

const minLength = 2;
const delayMs = 300;
const pageSize = 20;

/** Clients or leads by the typed words, from two letters, after a short pause. */
export function useCardOptions(kind: CardKind) {
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => setSearch(text.trim()), delayMs);
    return () => clearTimeout(timer);
  }, [text]);

  const short = search.length < minLength;
  const customers = useListCustomersQuery(
    { search, active: true, page: 1, pageSize },
    { skip: short || kind !== 'customer' },
  );
  const leads = useListLeadsQuery(
    { search, scope: 'All', source: null, category: null, page: 1, pageSize },
    { skip: short || kind !== 'lead' },
  );
  const query = kind === 'customer' ? customers : leads;
  const options: LetterCardOption[] = short
    ? []
    : kind === 'customer'
      ? (customers.data?.rows ?? []).map((row) => ({
          card: { customerId: row.publicId },
          name: row.displayName,
        }))
      : (leads.data?.items ?? []).map((row) => ({ card: { leadId: row.id }, name: row.company }));

  return {
    options,
    /** Nothing is asked before two letters. */
    short,
    loading: query.isFetching,
    error: short ? undefined : query.error,
    search: setText,
  };
}
