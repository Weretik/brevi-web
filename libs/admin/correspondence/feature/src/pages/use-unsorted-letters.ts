import {
  useGetUnsortedLettersQuery,
  useHideLettersMutation,
  useReturnLettersMutation,
} from '@admin/correspondence/data-access';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useEffect, useState } from 'react';

import type { UnsortedLetter } from '@admin/correspondence/model';

export const unsortedPageSize = 50;
/** The search waits this long after the last key before it asks the server. */
const searchDelayMs = 300;

/** «Нерозібрані листи»: the list, its search and «Сховані», the ticked letters and the open one. */
export function useUnsortedLetters() {
  const [text, setText] = useState('');
  const [query, setQuery] = useState({ hidden: false, search: '', page: 1 });
  const [selected, setSelected] = useState<readonly string[]>([]);
  const [open, setOpen] = useState<UnsortedLetter | null>(null);
  const list = useGetUnsortedLettersQuery(
    { ...query, pageSize: unsortedPageSize },
    { refetchOnMountOrArgChange: true },
  );
  const [hide, hiding] = useHideLettersMutation();
  const [giveBack, returning] = useReturnLettersMutation();
  const total = list.data?.total ?? 0;
  const lastPage = Math.max(1, Math.ceil(total / unsortedPageSize));

  const go = (patch: Partial<typeof query>) => {
    setSelected([]);
    setQuery((current) => ({ ...current, page: 1, ...patch }));
  };

  useEffect(() => {
    const search = text.trim();
    if (search === query.search) return;
    const timer = setTimeout(() => go({ search }), searchDelayMs);
    return () => clearTimeout(timer);
  }, [text, query.search]);

  // Sorting the last letters of the last page leaves it empty.
  useEffect(() => {
    if (list.data && !list.isFetching && query.page > lastPage) go({ page: lastPage });
  }, [list.data, list.isFetching, query.page, lastPage]);

  const busy = hiding.isLoading || returning.isLoading;
  const moveError = hiding.error ?? returning.error;
  return {
    query,
    text,
    setText,
    items: list.data?.items ?? [],
    total,
    loading: list.isFetching,
    error: list.error ? adminApiErrorMessage(list.error, 'Не вдалося завантажити листи.') : null,
    reload: list.refetch,
    setHidden: (hidden: boolean) => go({ hidden }),
    setPage: (page: number) => go({ page }),
    selected,
    select: (id: string, on: boolean) =>
      setSelected((current) => (on ? [...current, id] : current.filter((x) => x !== id))),
    busy,
    moveError: moveError ? adminApiErrorMessage(moveError, 'Не вдалося змінити листи.') : null,
    /** «Сховати» or, in «Сховані», «Повернути» for the ticked letters. */
    moveSelected: async () => {
      if (busy || selected.length === 0) return;
      const result = await (query.hidden ? giveBack(selected) : hide(selected));
      if (!result.error) setSelected([]);
    },
    open,
    setOpen,
  };
}
