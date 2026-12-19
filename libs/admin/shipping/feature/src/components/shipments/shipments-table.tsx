import { useGridLocaleText } from '@admin/shared/ui';
import {
  formatDay,
  formatMoment,
  formatWaybill,
  isProblemState,
  shipmentStateLabels,
  shipmentStatusHint,
} from '@admin/shipping/model';
import { Box, Paper, Typography } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';

import { RefreshStatusButton } from './refresh-status-button';

import type { Shipment } from '@admin/shipping/model';
import type { GridColDef, GridPaginationModel } from '@mui/x-data-grid';
import type {} from '@mui/x-data-grid/themeAugmentation';

interface Props {
  customerId: string;
  shipments: Shipment[];
  total: number;
  page: number;
  pageSize: number;
  loading: boolean;
  onPage: (page: number) => void;
  onOpen: (shipment: Shipment) => void;
}

const cell = { py: 1, minWidth: 0, whiteSpace: 'normal', lineHeight: 1.3 } as const;
const mono = { fontFamily: 'var(--admin-font-mono)', fontVariantNumeric: 'tabular-nums' };

function columns(customerId: string): GridColDef<Shipment>[] {
  return [
    {
      field: 'waybillNumber',
      headerName: 'ТТН',
      width: 170,
      renderCell: ({ row }) => (
        <Typography variant="body2" sx={{ ...mono, py: 1 }}>
          {formatWaybill(row.waybillNumber)}
        </Typography>
      ),
    },
    {
      field: 'sentOn',
      headerName: 'Відправлено',
      width: 110,
      renderCell: ({ row }) => (
        <Typography variant="body2" sx={{ ...mono, py: 1 }}>
          {formatDay(row.sentOn)}
        </Typography>
      ),
    },
    {
      field: 'address',
      headerName: 'Куди',
      flex: 1,
      minWidth: 200,
      renderCell: ({ row }) => (
        <Box sx={cell}>
          <Typography variant="body2">{row.address.title}</Typography>
          <Typography variant="caption" color="text.secondary">
            {row.address.recipientName}
            {row.seats > 1 ? `, місць: ${row.seats}` : ''}
          </Typography>
        </Box>
      ),
    },
    {
      field: 'state',
      headerName: 'Статус',
      flex: 1,
      minWidth: 200,
      renderCell: ({ row }) => (
        <Box sx={cell}>
          <Typography variant="body2" color={isProblemState(row.state) ? 'error' : 'text.primary'}>
            {row.statusText ?? shipmentStateLabels[row.state]}
          </Typography>
          {shipmentStatusHint(row) && (
            <Typography variant="caption" color="text.secondary">
              {shipmentStatusHint(row)}
            </Typography>
          )}
        </Box>
      ),
    },
    {
      field: 'checkedAt',
      headerName: 'Перевірено',
      width: 150,
      renderCell: ({ row }) => (
        <Typography variant="body2" color="text.secondary" sx={{ ...mono, py: 1 }}>
          {row.checkedAt ? formatMoment(row.checkedAt) : '—'}
        </Typography>
      ),
    },
    {
      field: 'refresh',
      headerName: '',
      width: 56,
      sortable: false,
      renderCell: ({ row }) => <RefreshStatusButton shipmentId={row.id} customerId={customerId} />,
    },
  ];
}

/** Waybills of a client, newest sent first; a row opens the drawer. */
export function ShipmentsTable({
  customerId,
  shipments,
  total,
  page,
  pageSize,
  loading,
  onPage,
  onOpen,
}: Props) {
  const model: GridPaginationModel = { page: page - 1, pageSize };
  return (
    <Paper variant="outlined" sx={{ height: 'var(--admin-table-height)', minWidth: 0 }}>
      <DataGrid
        aria-label="Відправки"
        rows={shipments}
        columns={columns(customerId)}
        rowCount={total}
        loading={loading}
        paginationMode="server"
        paginationModel={model}
        pageSizeOptions={[pageSize]}
        onPaginationModelChange={(next) => onPage(next.page + 1)}
        onRowClick={({ row }) => onOpen(row)}
        getRowHeight={() => 'auto'}
        disableColumnMenu
        disableColumnSorting
        disableVirtualization
        disableRowSelectionOnClick
        localeText={useGridLocaleText({ noRowsLabel: 'Відправок ще немає' })}
        sx={{ border: 0, '& .MuiDataGrid-row': { cursor: 'pointer' } }}
      />
    </Paper>
  );
}
