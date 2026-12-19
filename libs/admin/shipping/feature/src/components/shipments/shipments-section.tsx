import { ReferenceFilterChip } from '@admin/references/ui';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { usePageRights } from '@admin/shared/ui';
import { useGetCustomerShipmentsQuery } from '@admin/shipping/data-access';
import { shipmentFilterLabels } from '@admin/shipping/model';
import AddIcon from '@mui/icons-material/Add';
import { Alert, Button, Stack, Tooltip, Typography } from '@mui/material';
import { useState } from 'react';

import { ShipmentDrawer } from './shipment-drawer';
import { ShipmentsTable } from './shipments-table';

import type { DeliveryAddress, Shipment, ShipmentFilter } from '@admin/shipping/model';

const pageSize = 20;
const filters: readonly ShipmentFilter[] = ['all', 'active', 'received'];

interface Props {
  customerId: string;
  addresses: DeliveryAddress[];
}

/**
 * «Відправки» of the tab (SHP-001 R-03 – R-06): the client's waybills, 20 per page, newest sent first, with
 * «Усі / В дорозі / Отримані». A waybill needs an address, so «Додати ТТН» waits for the first one.
 */
export function ShipmentsSection({ customerId, addresses }: Props) {
  const { canCreate } = usePageRights();
  const [filter, setFilter] = useState<ShipmentFilter>('all');
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<Shipment | 'new' | null>(null);
  const list = useGetCustomerShipmentsQuery({ customerId, filter, page, pageSize });
  const noAddress = addresses.length === 0;

  return (
    <Stack sx={{ gap: 1.5 }}>
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
        <Typography variant="h6">Відправки</Typography>
        {canCreate && (
          <Tooltip title={noAddress ? 'Спершу додайте адресу доставки.' : ''}>
            <span>
              <Button startIcon={<AddIcon />} disabled={noAddress} onClick={() => setOpen('new')}>
                Додати ТТН
              </Button>
            </span>
          </Tooltip>
        )}
      </Stack>
      <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>
        {filters.map((value) => (
          <ReferenceFilterChip
            key={value}
            label={shipmentFilterLabels[value]}
            selected={filter === value}
            onClick={() => {
              setFilter(value);
              setPage(1);
            }}
          />
        ))}
      </Stack>
      {list.data && !list.data.connected && (
        <Alert severity="warning">
          Нову пошту не підключено: статуси ТТН не оновлюються. Номери ТТН і адреси зберігаються.
        </Alert>
      )}
      {list.isError && (
        <Alert
          severity="error"
          action={<Button onClick={() => void list.refetch()}>Повторити</Button>}
        >
          {adminApiErrorMessage(list.error, 'Не вдалося завантажити відправки клієнта.')}
        </Alert>
      )}
      <ShipmentsTable
        customerId={customerId}
        shipments={list.data?.items ?? []}
        total={list.data?.total ?? 0}
        page={page}
        pageSize={pageSize}
        loading={list.isFetching && !list.data}
        onPage={setPage}
        onOpen={setOpen}
      />
      {open && (
        <ShipmentDrawer
          customerId={customerId}
          shipment={open === 'new' ? null : open}
          addresses={addresses}
          onClose={() => setOpen(null)}
        />
      )}
    </Stack>
  );
}
