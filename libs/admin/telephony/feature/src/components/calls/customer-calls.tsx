import { ReferenceFilterChip } from '@admin/references/ui';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useGetCustomerCallsQuery } from '@admin/telephony/data-access';
import { callKindLabels, emptyCallsReason } from '@admin/telephony/model';
import { Alert, Button, Stack } from '@mui/material';
import { useState } from 'react';

import { CallsTable } from './calls-table';

import type { CallKind } from '@admin/telephony/model';

const pageSize = 20;
const kinds: readonly CallKind[] = ['all', 'incoming', 'outgoing', 'missed'];
/** New calls come through the webhook; the tab asks again every 20 seconds while it is open. */
const pollingInterval = 20_000;

/**
 * Client card tab «Дзвінки» (TEL-001 R-06): every call of the client's contact phones from Binotel for all time,
 * 20 per page, newest first, with «Усі / Вхідні / Вихідні / Пропущені».
 */
export function CustomerCalls({ customerPublicId }: { customerPublicId: string }) {
  const [kind, setKind] = useState<CallKind>('all');
  const [page, setPage] = useState(1);
  const list = useGetCustomerCallsQuery(
    { customerId: customerPublicId, kind, page, pageSize },
    { pollingInterval, skipPollingIfUnfocused: true },
  );

  return (
    <Stack sx={{ gap: 1.5 }}>
      <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>
        {kinds.map((value) => (
          <ReferenceFilterChip
            key={value}
            label={callKindLabels[value]}
            selected={kind === value}
            onClick={() => {
              setKind(value);
              setPage(1);
            }}
          />
        ))}
      </Stack>
      {list.isError && (
        <Alert
          severity="error"
          action={<Button onClick={() => void list.refetch()}>Повторити</Button>}
        >
          {adminApiErrorMessage(list.error, 'Не вдалося завантажити дзвінки клієнта.')}
        </Alert>
      )}
      <CallsTable
        calls={list.data?.items ?? []}
        total={list.data?.total ?? 0}
        page={page}
        pageSize={pageSize}
        loading={list.isFetching && !list.data}
        emptyText={list.data ? emptyCallsReason(list.data) : 'Дзвінків немає'}
        onPage={setPage}
      />
    </Stack>
  );
}
