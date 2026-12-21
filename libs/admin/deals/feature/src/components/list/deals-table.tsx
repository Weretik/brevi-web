import { dealResultLabel, formatDealDate, formatDealMoney } from '@admin/deals/model';
import { useGridLocaleText } from '@admin/shared/ui';
import { Box, Paper, Typography } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';

import { DealCustomerCell } from './deal-customer-cell';

import type { DealSummary } from '@admin/deals/model';
import type { GridColDef, GridPaginationModel } from '@mui/x-data-grid';
import type {} from '@mui/x-data-grid/themeAugmentation';

interface Props {
  deals: DealSummary[];
  total: number;
  page: number;
  pageSize: number;
  loading: boolean;
  emptyText: string;
  /** Inside a client card «Юрособа» takes the place of the client column (CP-004). */
  withCustomer?: boolean;
  onPage: (page: number) => void;
  onOpen: (deal: DealSummary) => void;
}

const cell = { py: 1, minWidth: 0, whiteSpace: 'normal', lineHeight: 1.3 } as const;
const mono = { fontFamily: 'var(--admin-font-mono)', fontVariantNumeric: 'tabular-nums' };

const columns: GridColDef<DealSummary>[] = [
  {
    field: 'title',
    headerName: 'Угода',
    flex: 1.2,
    minWidth: 220,
    renderCell: ({ row }) => (
      <Box sx={cell}>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {row.title}
        </Typography>
        {row.keepinCrmAgreementId !== null && (
          <Typography variant="caption" color="text.secondary" sx={mono}>
            № {row.keepinCrmAgreementId}
          </Typography>
        )}
      </Box>
    ),
  },
  {
    field: 'customerName',
    headerName: 'Клієнт',
    flex: 1,
    minWidth: 200,
    renderCell: ({ row }) => (
      <Box sx={cell}>
        <DealCustomerCell customerId={row.customerId} customerName={row.customerName} />
        {row.legalEntityName && (
          <Typography variant="caption" color="text.secondary">
            {row.legalEntityName}
          </Typography>
        )}
      </Box>
    ),
  },
  {
    field: 'legalEntityName',
    headerName: 'Юрособа',
    flex: 0.8,
    minWidth: 160,
    renderCell: ({ row }) => (
      <Typography variant="body2" sx={cell}>
        {row.legalEntityName ?? '—'}
      </Typography>
    ),
  },
  {
    field: 'stageName',
    headerName: 'Стадія',
    flex: 0.8,
    minWidth: 150,
    renderCell: ({ row }) => (
      <Box sx={cell}>
        <Typography variant="body2">{row.stageName ?? '—'}</Typography>
        {row.result && (
          <Typography variant="caption" color="text.secondary">
            {dealResultLabel(row.result)}
          </Typography>
        )}
      </Box>
    ),
  },
  {
    field: 'total',
    headerName: 'Сума',
    width: 150,
    align: 'right',
    headerAlign: 'right',
    renderCell: ({ row }) => (
      <Typography variant="body2" sx={{ ...mono, py: 1 }}>
        {formatDealMoney(row.total, row.currency)}
      </Typography>
    ),
  },
  {
    field: 'responsibleName',
    headerName: 'Відповідальний',
    flex: 0.7,
    minWidth: 150,
    valueGetter: (_value, row) => row.responsibleName ?? '—',
  },
  {
    field: 'openedAt',
    headerName: 'Створено',
    width: 120,
    renderCell: ({ row }) => (
      <Typography variant="body2" sx={{ ...mono, py: 1 }}>
        {formatDealDate(row.openedAt)}
      </Typography>
    ),
  },
];

/** R-01: newest first, a page from the server; a row opens the deal in the side panel. */
export function DealsTable({ withCustomer = true, ...props }: Props) {
  const hidden = withCustomer ? 'legalEntityName' : 'customerName';
  const model: GridPaginationModel = { page: props.page - 1, pageSize: props.pageSize };
  return (
    <Paper variant="outlined" sx={{ height: 'var(--admin-table-height)', minWidth: 0 }}>
      <DataGrid
        aria-label="Угоди"
        rows={props.deals}
        columns={columns.filter((c) => c.field !== hidden)}
        getRowHeight={() => 'auto'}
        loading={props.loading}
        paginationMode="server"
        rowCount={props.total}
        paginationModel={model}
        pageSizeOptions={[props.pageSize]}
        onPaginationModelChange={(next) => props.onPage(next.page + 1)}
        disableRowSelectionOnClick
        disableColumnMenu
        disableColumnSorting
        disableVirtualization
        onRowClick={({ row }) => props.onOpen(row)}
        localeText={useGridLocaleText({ noRowsLabel: props.emptyText })}
        sx={{ border: 0, '& .MuiDataGrid-row': { cursor: 'pointer' } }}
      />
    </Paper>
  );
}
