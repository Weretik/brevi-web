import { useGridLocaleText } from '@admin/shared/ui';
import { Paper } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';

import { shipmentsColumns } from './shipments-columns';

import type { Shipment } from '@admin/shipping/model';
import type { GridPaginationModel } from '@mui/x-data-grid';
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
        columns={shipmentsColumns(customerId)}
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
