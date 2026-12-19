import { useGetProductionOrdersQuery } from '@admin/production/data-access';
import { emptyProductionOrderFilters, todayIso } from '@admin/production/model';
import { ProductionOrdersGrid } from '@admin/production/ui';
import AddIcon from '@mui/icons-material/Add';
import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import type { GridPaginationModel } from '@mui/x-data-grid';

interface Props {
  customerPublicId: string;
  /** «Нове завдання в цех» from a КП of this client, by the usual rule (правка 19.12 п.55). */
  onCreate?: () => void;
  /** The card's period: orders dated in it. */
  from?: string;
  to?: string;
}

/**
 * Client card tab «Завдання в цех» (CARD-001): orders made from this client's КП and old orders of
 * «Цех» found by КП number or client name (CARD-001 R-04), newest number first, 20 per page. A row
 * opens the order; «Нове завдання в цех» starts one from a КП of this client.
 */
export function CustomerProductionOrders({ customerPublicId, onCreate, from, to }: Props) {
  const navigate = useNavigate();
  const [today] = useState(todayIso);
  const [pagination, setPagination] = useState<GridPaginationModel>({ page: 0, pageSize: 20 });
  const list = useGetProductionOrdersQuery({
    search: '',
    status: null,
    manager: null,
    dueTo: null,
    stage: null,
    page: pagination.page + 1,
    pageSize: pagination.pageSize,
    customerPublicId,
    filters: { ...emptyProductionOrderFilters, from: from ?? null, to: to ?? null },
  });

  return (
    <Stack sx={{ gap: 1.5 }}>
      {onCreate && (
        <Box>
          <Button variant="contained" startIcon={<AddIcon />} onClick={onCreate}>
            Нове завдання в цех
          </Button>
        </Box>
      )}
      <Typography variant="body2" color="text.secondary">
        Завдання в цех створюється з КП клієнта: «Нове завдання в цех» відкриє КП цього клієнта.
      </Typography>
      {list.isError && (
        <Alert
          severity="error"
          action={<Button onClick={() => void list.refetch()}>Повторити</Button>}
        >
          Не вдалося завантажити завдання в цех.
        </Alert>
      )}
      <ProductionOrdersGrid
        rows={list.data?.items ?? []}
        rowCount={list.data?.total ?? 0}
        loading={list.isFetching}
        searching={false}
        today={today}
        paginationModel={pagination}
        onPaginationModelChange={setPagination}
        onOpen={(order) => navigate(`/production/orders/${order.id}`)}
      />
    </Stack>
  );
}
