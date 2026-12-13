import { useGridLocaleText } from '@admin/shared/ui';
import {
  callResultLabel,
  callTypeLabel,
  formatCallMoment,
  formatCallSeconds,
} from '@admin/telephony/model';
import { Box, Paper, Typography } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';

import { CallListenButton } from './call-listen-button';

import type { CustomerCall } from '@admin/telephony/model';
import type { GridColDef, GridPaginationModel } from '@mui/x-data-grid';
import type {} from '@mui/x-data-grid/themeAugmentation';

interface Props {
  calls: CustomerCall[];
  total: number;
  page: number;
  pageSize: number;
  loading: boolean;
  emptyText: string;
  onPage: (page: number) => void;
}

const cell = { py: 1, minWidth: 0, whiteSpace: 'normal', lineHeight: 1.3 } as const;
const mono = { fontFamily: 'var(--admin-font-mono)', fontVariantNumeric: 'tabular-nums' };

const columns: GridColDef<CustomerCall>[] = [
  {
    field: 'startedAt',
    headerName: 'Дата і час',
    width: 160,
    renderCell: ({ row }) => (
      <Typography variant="body2" sx={{ ...mono, py: 1 }}>
        {formatCallMoment(row.startedAt)}
      </Typography>
    ),
  },
  {
    field: 'direction',
    headerName: 'Тип',
    width: 130,
    renderCell: ({ row }) => (
      <Typography variant="body2" sx={{ py: 1 }} color={row.missed ? 'error' : 'text.primary'}>
        {callTypeLabel(row)}
      </Typography>
    ),
  },
  {
    field: 'externalNumber',
    headerName: 'Номер',
    width: 150,
    renderCell: ({ row }) => (
      <Typography variant="body2" sx={{ ...mono, py: 1 }}>
        {row.externalNumber}
      </Typography>
    ),
  },
  {
    field: 'managerName',
    headerName: 'Менеджер',
    flex: 1,
    minWidth: 160,
    renderCell: ({ row }) => (
      <Box sx={cell}>
        <Typography variant="body2">{row.managerName ?? '—'}</Typography>
        {row.internalNumber && (
          <Typography variant="caption" color="text.secondary" sx={mono}>
            внутр. {row.internalNumber}
          </Typography>
        )}
      </Box>
    ),
  },
  {
    field: 'outcome',
    headerName: 'Результат',
    flex: 0.8,
    minWidth: 150,
    renderCell: ({ row }) => (
      <Box sx={cell}>
        <Typography variant="body2">{callResultLabel(row)}</Typography>
        {row.waitSeconds > 0 && (
          <Typography variant="caption" color="text.secondary">
            очікування {formatCallSeconds(row.waitSeconds)}
          </Typography>
        )}
      </Box>
    ),
  },
  {
    field: 'hasRecording',
    headerName: 'Запис',
    width: 260,
    renderCell: ({ row }) => (row.hasRecording ? <CallListenButton callId={row.id} /> : null),
  },
];

/** TEL-001 R-06: newest first, a page from the server; «Слухати» on answered calls. */
export function CallsTable(props: Props) {
  const model: GridPaginationModel = { page: props.page - 1, pageSize: props.pageSize };
  return (
    <Paper variant="outlined" sx={{ height: 'var(--admin-table-height)', minWidth: 0 }}>
      <DataGrid
        aria-label="Дзвінки"
        rows={props.calls}
        columns={columns}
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
        localeText={useGridLocaleText({ noRowsLabel: props.emptyText })}
        sx={{ border: 0 }}
      />
    </Paper>
  );
}
