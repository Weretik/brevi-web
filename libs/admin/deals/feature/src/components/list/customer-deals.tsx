import { useGetDealsQuery } from '@admin/deals/data-access';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { Alert, Button, Stack } from '@mui/material';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { DealsTable } from './deals-table';
import { dealPath } from '../../deals.routes';

const pageSize = 20;

/**
 * Client card tab «Угоди» (DEAL-001): this client's deals from KeepinCRM for all time, 20 per page,
 * newest first. A row opens the deal on «Угоди».
 */
export function CustomerDeals({ customerPublicId }: { customerPublicId: string }) {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const list = useGetDealsQuery({ page, pageSize, customerId: customerPublicId });

  return (
    <Stack sx={{ gap: 1.5 }}>
      {list.isError && (
        <Alert
          severity="error"
          action={<Button onClick={() => void list.refetch()}>Повторити</Button>}
        >
          {adminApiErrorMessage(list.error, 'Не вдалося завантажити угоди клієнта.')}
        </Alert>
      )}
      <DealsTable
        deals={list.data?.items ?? []}
        total={list.data?.total ?? 0}
        page={page}
        pageSize={pageSize}
        loading={list.isFetching}
        emptyText="У клієнта немає угод з KeepinCRM"
        withCustomer={false}
        onPage={setPage}
        onOpen={(deal) => navigate(dealPath(deal.id))}
      />
    </Stack>
  );
}
