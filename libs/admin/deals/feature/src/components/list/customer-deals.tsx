import { useGetDealsQuery } from '@admin/deals/data-access';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { PageRightsScope, usePageRights } from '@admin/shared/ui';
import AddIcon from '@mui/icons-material/Add';
import { Alert, Box, Button, Stack } from '@mui/material';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { DealsTable } from './deals-table';
import { dealPath } from '../../deals.routes';
import { DealDrawer } from '../editor/deal-drawer';

import type { DealDrawerTarget } from '../editor/use-deal-editor';
import type { DealCustomerOption } from '@admin/deals/model';

const pageSize = 20;

interface Props {
  customerPublicId: string;
  /** The client's name, so «Нова угода» opens with the client chosen. */
  customerName: string;
}

/**
 * Client card tab «Угоди» (DEAL-001, DEAL-002): this client's deals for all time, 20 per page,
 * newest first. A row opens the deal on «Угоди»; «Нова угода» makes one for this client, the same
 * deal «Угоди» shows. Buttons follow the rights of the page `deals`.
 */
export function CustomerDeals(props: Props) {
  return (
    <PageRightsScope page="deals">
      <CustomerDealsTab {...props} />
    </PageRightsScope>
  );
}

function CustomerDealsTab({ customerPublicId, customerName }: Props) {
  const navigate = useNavigate();
  const { canCreate } = usePageRights();
  const [page, setPage] = useState(1);
  const [panel, setPanel] = useState<DealDrawerTarget | null>(null);
  const list = useGetDealsQuery({ page, pageSize, customerId: customerPublicId });
  const customer: DealCustomerOption = { publicId: customerPublicId, name: customerName };

  return (
    <Stack sx={{ gap: 1.5 }}>
      {canCreate && (
        <Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setPanel({ kind: 'new', customer })}
          >
            Нова угода
          </Button>
        </Box>
      )}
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
        emptyText="У клієнта ще немає угод"
        withCustomer={false}
        onPage={setPage}
        onOpen={(deal) => navigate(dealPath(deal.id))}
      />
      {panel && (
        <DealDrawer
          key={panel.kind}
          target={panel}
          onClose={() => setPanel(null)}
          onCreated={(deal) =>
            setPanel({ kind: 'deal', id: deal.id, title: deal.title, justCreated: true })
          }
        />
      )}
    </Stack>
  );
}
