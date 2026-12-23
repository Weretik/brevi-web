import { useChangeSiteRequestMutation, useListSiteRequestsQuery } from '@admin/leads/data-access';
import { siteRequestActions } from '@admin/leads/model';
import { useSavedNotice } from '@admin/references/ui';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useState } from 'react';

import type {
  SiteRequest,
  SiteRequestAction,
  SiteRequestScope,
  SiteRequestViewer,
} from '@admin/leads/model';
import type { GridPaginationModel } from '@mui/x-data-grid';

const done: Record<SiteRequestAction, string> = {
  Take: 'Заявка тепер ваша',
  Done: 'Заявку закрито',
  Spam: 'Позначено «Не заявка»',
  Reopen: 'Заявка знову нова',
};

/** «Заявки з сайту» (LEAD-002): the tab, the server page and the side panel of one request. */
export function useSiteRequests(viewer: SiteRequestViewer) {
  const [scope, setScopeValue] = useState<SiteRequestScope>('Open');
  const [pagination, setPagination] = useState<GridPaginationModel>({ page: 0, pageSize: 50 });
  /** The open request as last known: a closed one leaves the list but stays in the panel. */
  const [opened, setOpened] = useState<SiteRequest | null>(null);
  const { notice, showNotice, clearNotice } = useSavedNotice();
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const query = useListSiteRequestsQuery({
    scope,
    page: pagination.page + 1,
    pageSize: pagination.pageSize,
  });
  const [change, changing] = useChangeSiteRequestMutation();
  const listed = query.data?.items.find((item) => item.id === opened?.id);
  const request = listed && opened && listed.version >= opened.version ? listed : opened;

  return {
    scope,
    setScope: (value: SiteRequestScope) => {
      setScopeValue(value);
      setPagination((current) => ({ ...current, page: 0 }));
    },
    pagination,
    setPagination,
    page: query.data,
    loading: query.isFetching,
    error: query.isError
      ? adminApiErrorMessage(query.error, 'Не вдалося завантажити заявки.')
      : null,
    retry: () => void query.refetch(),
    panel: {
      request,
      actions: request ? siteRequestActions(request, viewer) : [],
      note,
      setNote,
      error,
      busy: changing.isLoading,
      notice,
      open: (id: number) => {
        setError(null);
        setNote('');
        clearNotice();
        setOpened(query.data?.items.find((item) => item.id === id) ?? null);
      },
      close: () => setOpened(null),
      run: async (action: SiteRequestAction) => {
        if (!request) return;
        setError(null);
        try {
          const changed = await change({
            id: request.id,
            action,
            version: request.version,
            note: action === 'Done' || action === 'Spam' ? note : null,
          }).unwrap();
          setOpened(changed);
          if (action !== 'Take') setNote('');
          showNotice(`${done[action]}.`);
        } catch (failure) {
          setError(adminApiErrorMessage(failure, 'Не вдалося змінити заявку.'));
        }
      },
    },
  };
}

export type SiteRequestPanel = ReturnType<typeof useSiteRequests>['panel'];
